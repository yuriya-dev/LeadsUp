const jwt = require('jsonwebtoken');
const supabase = require('../config/supabaseClient'); // Import Supabase Client

const authenticateToken = async (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: 'Akses ditolak. Token tidak ditemukan.' });
  }

  try {
    // 1. Verifikasi Signature Token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // 2. [BARU] Verifikasi apakah User masih ada di Database
    // Ini mencegah user yang sudah dihapus tapi masih punya token lama untuk mengakses API
    const { data: user, error } = await supabase
      .from('users')
      .select('id, role, email')
      .eq('id', decoded.id || decoded.sub) // Supabase JWT biasanya pakai 'sub' untuk ID
      .single();

    if (error || !user) {
       // Jika user tidak ditemukan di DB, tolak tokennya
       return res.status(401).json({ message: 'User tidak ditemukan atau sudah dihapus.' });
    }

    // 3. Attach user ke request
    req.user = user; 
    next();
  } catch (error) {
    console.error("Auth Error:", error.message);
    return res.status(403).json({ message: 'Token tidak valid.' });
  }
};

module.exports = authenticateToken;