const supabase = require('../config/supabaseClient');

const authenticateToken = async (req, res, next) => {
  console.log('\n🔵 ========== AUTH MIDDLEWARE ==========');
  console.log('📍 Path:', req.path);
  console.log('🔧 Method:', req.method);
  
  const authHeader = req.headers['authorization'];
  
  if (!authHeader) {
    console.log('❌ Authorization header missing');
    console.log('=====================================\n');
    return res.status(401).json({ message: 'Akses ditolak. Token tidak ditemukan.' });
  }
  
  console.log('✅ Authorization header found');
  
  const token = authHeader.split(' ')[1];

  if (!token) {
    console.log('❌ Token format invalid (no Bearer token)');
    console.log('=====================================\n');
    return res.status(401).json({ message: 'Akses ditolak. Token tidak ditemukan.' });
  }

  console.log('🔑 Token extracted (first 30 chars):', token.substring(0, 30) + '...');

  try {
    // 1. Verifikasi token dengan Supabase
    console.log('⏳ Verifying with Supabase Auth...');
    
    const { data: { user: authUser }, error: authError } = await supabase.auth.getUser(token);
    
    if (authError) {
      console.log('❌ Supabase Auth Error:', authError.message);
      console.log('=====================================\n');
      return res.status(401).json({ message: 'Token tidak valid atau sudah expired.' });
    }
    
    if (!authUser) {
      console.log('❌ No user returned from Supabase');
      console.log('=====================================\n');
      return res.status(401).json({ message: 'Token tidak valid.' });
    }

    console.log('✅ Supabase Auth Success');
    console.log('👤 User ID:', authUser.id);
    console.log('📧 Email:', authUser.email);

    // 2. Ambil role dari tabel 'users'
    console.log('⏳ Fetching user from database...');
    
    const { data: dbUser, error: dbError } = await supabase
      .from('users')
      .select('id, role, email, name')
      .eq('id', authUser.id)
      .single();

    if (dbError) {
      console.log('❌ Database Error:', dbError.message);
      console.log('Code:', dbError.code);
      console.log('Details:', dbError.details);
      console.log('=====================================\n');
      return res.status(401).json({ message: 'User tidak ditemukan di database.' });
    }
    
    if (!dbUser) {
      console.log('❌ User not found in users table');
      console.log('User ID searched:', authUser.id);
      console.log('=====================================\n');
      return res.status(401).json({ message: 'User tidak ditemukan di database.' });
    }

    console.log('✅ Database User Found:');
    console.log('   ID:', dbUser.id);
    console.log('   Email:', dbUser.email);
    console.log('   Name:', dbUser.name);
    console.log('   🎭 ROLE:', dbUser.role); // <-- PALING PENTING!

    // 3. Attach user
    req.user = {
      id: dbUser.id,
      email: dbUser.email,
      name: dbUser.name,
      role: dbUser.role
    };

    console.log('✅ AUTH SUCCESS - User attached to req.user');
    console.log('=====================================\n');
    
    next();
  } catch (error) {
    console.error('❌ UNEXPECTED ERROR:', error.message);
    console.error('Stack:', error.stack);
    console.log('=====================================\n');
    return res.status(403).json({ message: 'Token tidak valid.' });
  }
};

module.exports = authenticateToken;