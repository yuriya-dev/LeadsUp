const supabase = require('../config/supabaseClient');

const logActivity = async (userId, userName, action, details) => {
  try {
    await supabase.from('audit_logs').insert([{
      user_id: userId,
      user_name: userName || 'System',
      action: action,
      details: details
    }]);
  } catch (error) {
    console.error("Gagal mencatat log:", error.message);
    // Jangan throw error agar tidak mengganggu flow utama aplikasi
  }
};

module.exports = logActivity;