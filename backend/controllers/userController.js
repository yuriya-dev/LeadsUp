const supabase = require('../config/supabaseClient');

const userController = {
  // Ambil semua user
  getAllUsers: async (req, res) => {
    try {
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      res.json(data);
    } catch (error) {
      console.error("Gagal mengambil users:", error.message);
      res.status(500).json({ message: error.message });
    }
  },

  // Create User
  createUser: async (req, res) => {
    const { email, password, name, role, avatar_url } = req.body; // Tambah avatar_url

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

  // [BARU] Update User
  updateUser: async (req, res) => {
    const { id } = req.params;
    const { email, name, role, password, avatar_url } = req.body;

    try {
      // 1. Update Auth (Password & Metadata)
      const authUpdates = {
        email,
        user_metadata: { full_name: name, role, avatar_url },
        email_confirm: true
      };
      if (password && password.trim() !== "") {
        authUpdates.password = password;
      }

      const { error: authError } = await supabase.auth.admin.updateUserById(id, authUpdates);
      if (authError) throw authError;

      // 2. Update Public Users (Data Tampilan)
      const { error: dbError } = await supabase
        .from('users')
        .update({
            email,
            name,
            role,
            avatar_url,
            updated_at: new Date().toISOString()
        })
        .eq('id', id);

      if (dbError) throw dbError;

      res.json({ message: 'User berhasil diperbarui' });
    } catch (error) {
      console.error("Gagal update user:", error.message);
      res.status(500).json({ message: error.message });
    }
  },

  // Hapus User
  deleteUser: async (req, res) => {
    const { id } = req.params;
    try {
      // Unassign Leads & Logs (Safety)
      await supabase.from('leads').update({ assigned_to: null }).eq('assigned_to', id);
      await supabase.from('audit_logs').update({ user_id: null }).eq('user_id', id);
      
      // Delete Auth (Otomatis delete public users jika cascade, tapi kita manual aja biar aman)
      const { error: authError } = await supabase.auth.admin.deleteUser(id);
      if (authError) throw authError;
      
      // Delete Public (Jika belum terhapus otomatis)
      await supabase.from('users').delete().eq('id', id);

      res.json({ message: 'User berhasil dihapus.' });
    } catch (error) {
      console.error("Error Delete User:", error.message);
      res.status(500).json({ message: error.message });
    }
  }
};

module.exports = userController;