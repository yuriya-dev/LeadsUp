const supabase = require('../config/supabaseClient');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const authController = {
  // Registrasi User Baru
  register: async (req, res) => {
    const { email, password, name } = req.body;

    try {
      // 1. Cek apakah email sudah ada
      const { data: existingUser } = await supabase
        .from('users')
        .select('email')
        .eq('email', email)
        .single();

      if (existingUser) {
        return res.status(400).json({ message: 'Email sudah terdaftar.' });
      }

      // 2. Hash password
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(password, salt);

      // 3. Simpan ke Supabase
      const { data, error } = await supabase
        .from('users')
        .insert([
          { email, password: hashedPassword, name, role: 'admin' }
        ])
        .select();

      if (error) throw error;

      res.status(201).json({ message: 'Registrasi berhasil', user: data[0] });

    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  },

  // Login User
  login: async (req, res) => {
    const { email, password } = req.body;

    try {
      // 1. Cari user berdasarkan email
      const { data: user, error } = await supabase
        .from('users')
        .select('*')
        .eq('email', email)
        .single();

      if (error || !user) {
        return res.status(404).json({ message: 'User tidak ditemukan.' });
      }

      // 2. Validasi password dengan bcrypt
      const validPassword = await bcrypt.compare(password, user.password);
      if (!validPassword) {
        return res.status(400).json({ message: 'Password salah.' });
      }

      // 3. Buat JWT Token
      const token = jwt.sign(
        { id: user.id, email: user.email, role: user.role },
        process.env.JWT_SECRET,
        { expiresIn: '1d' } // Token berlaku 1 hari
      );

      res.status(200).json({
        message: 'Login berhasil',
        token,
        user: { id: user.id, name: user.name, email: user.email }
      });

    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  }
};

module.exports = authController;