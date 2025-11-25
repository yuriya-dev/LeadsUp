const supabase = require('../config/supabaseClient');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const logActivity = require('../utils/logger'); // [BARU] Import Logger

const authController = {
  // Registrasi User Baru
  register: async (req, res) => {
    const { email, password, name } = req.body;

    try {
      const { data: existingUser } = await supabase
        .from('users')
        .select('email')
        .eq('email', email)
        .single();

      if (existingUser) {
        return res.status(400).json({ message: 'Email sudah terdaftar.' });
      }

      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(password, salt);

      const { data, error } = await supabase
        .from('users')
        .insert([
          { email, password: hashedPassword, name, role: 'sales' } // Default role sales
        ])
        .select();

      if (error) throw error;
      
      // [BARU] Catat Log Register
      await logActivity(null, 'System', 'REGISTER_USER', `Mendaftarkan user baru: ${email}`);

      res.status(201).json({ message: 'Registrasi berhasil', user: data[0] });

    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  },

  // Login User
  login: async (req, res) => {
    const { email, password } = req.body;

    try {
      const { data: user, error } = await supabase
        .from('users')
        .select('*')
        .eq('email', email)
        .single();

      if (error || !user) {
        return res.status(404).json({ message: 'User tidak ditemukan.' });
      }

      const validPassword = await bcrypt.compare(password, user.password);
      if (!validPassword) {
        // [BARU] Catat Log Gagal Login (Opsional, hati-hati spam log)
        // await logActivity(user.id, user.name, 'LOGIN_FAILED', 'Password salah');
        return res.status(400).json({ message: 'Password salah.' });
      }

      const token = jwt.sign(
        { id: user.id, email: user.email, role: user.role },
        process.env.JWT_SECRET,
        { expiresIn: '1d' }
      );

      // [BARU] Catat Log Login Berhasil
      await logActivity(user.id, user.name, 'LOGIN', 'User berhasil login');

      res.status(200).json({
        message: 'Login berhasil',
        token,
        user: { id: user.id, name: user.name, email: user.email, role: user.role }
      });

    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  }
};

module.exports = authController;