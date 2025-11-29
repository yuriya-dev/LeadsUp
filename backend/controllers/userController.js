const supabase = require('../config/supabaseClient');
const cache = require('../utils/cache');

const userController = {
  // Ambil semua user
  getAllUsers: async (req, res) => {
    const cacheKey = 'users:all';

    try {
      // Cek cache terlebih dahulu
      const cachedData = await cache.get(cacheKey);
      if (cachedData) {
        return res.json(cachedData);
      }

      const { data, error } = await supabase
        .from('users')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;

      // Simpan ke cache (TTL 5 menit)
      await cache.set(cacheKey, data, 300);

      res.json(data);
    } catch (error) {
      console.error("Gagal mengambil users:", error.message);
      res.status(500).json({ message: error.message });
    }
  },

  // Create User
  createUser: async (req, res) => {
    const { email, password, name, role, avatar_url } = req.body;

    try {
      // 1. Buat User Auth
      const { data: authData, error: authError } = await supabase.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        user_metadata: { full_name: name, role: role || 'sales', avatar_url }
      });

      if (authError) throw authError;

      // 2. Simpan ke Public Users
      const { error: dbError } = await supabase
        .from('users')
        .insert([{
          id: authData.user.id,
          email,
          name,
          role: role || 'sales',
          avatar_url // Simpan URL foto
        }]);

      if (dbError) {
        await supabase.auth.admin.deleteUser(authData.user.id);
        throw dbError;
      }

      res.status(201).json({ message: 'User berhasil dibuat', user: authData.user });
    } catch (error) {
      console.error("Gagal membuat user:", error.message);
      res.status(500).json({ message: error.message });
    }
  },

  // Update User
  updateUser: async (req, res) => {
    const { id } = req.params;
    const { email, name, role, password, avatar_url } = req.body;
    const requester = req.user;

    if (requester.role !== 'admin' && requester.role !== 'super_admin' && requester.id !== id) {
        return res.status(403).json({ message: "Akses ditolak." });
    }

    try {
      const updates = {
          user_metadata: { full_name: name, avatar_url }
      };
      const dbUpdates = {
          name,
          avatar_url,
          updated_at: new Date().toISOString()
      };

      // Super Admin & Admin boleh ganti role/email
      if (requester.role === 'admin' || requester.role === 'super_admin') {
          updates.email = email;
          updates.user_metadata.role = role;
          updates.email_confirm = true;
          dbUpdates.email = email;
          dbUpdates.role = role;
      } else {
          updates.user_metadata.role = requester.role; 
      }

      if (password && password.trim() !== "") {
        updates.password = password;
      }

      const { error: authError } = await supabase.auth.admin.updateUserById(id, updates);
      if (authError) throw authError;

      const { error: dbError } = await supabase.from('users').update(dbUpdates).eq('id', id);
      if (dbError) throw dbError;

      // Invalidate cache untuk users
      await cache.invalidate('users:*');

      res.json({ message: 'User berhasil diperbarui' });
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  },

  // Delete User hanya untuk SUPER ADMIN
  deleteUser: async (req, res) => {
    const { id } = req.params;
    const requester = req.user; // User yang sedang login

    // 1. CEK ROLE: Hanya 'super_admin' yang boleh menghapus
    if (requester.role !== 'super_admin') {
        return res.status(403).json({ 
            message: "Akses Ditolak: Hanya Super Admin yang dapat menghapus user." 
        });
    }

    try {
      // 2. Unassign Leads
      await supabase.from('leads').update({ assigned_to: null }).eq('assigned_to', id);
      
      // 3. Unassign Audit Logs
      await supabase.from('audit_logs').update({ user_id: null }).eq('user_id', id);
      
      // 4. Hapus dari Auth
      const { error: authError } = await supabase.auth.admin.deleteUser(id);
      
      if (authError) throw authError;

      // 5. Hapus manual dari public jika belum terhapus
      await supabase.from('users').delete().eq('id', id);

      // Invalidate cache untuk users dan leads
      await cache.invalidate('users:*');
      await cache.invalidate('leads:*');

      res.json({ message: 'User berhasil dihapus.' });
    } catch (error) {
      console.error("Error Delete User:", error.message);
      res.status(500).json({ message: error.message });
    }
  }
};

module.exports = userController;