const cron = require('node-cron');
const supabase = require('../config/supabaseClient');

const initCronJobs = () => {
  console.log('🕒 Sistem Penjadwalan Otomatis (Cron Jobs) Aktif...');

  // --- JOB 1: AUTO-ARCHIVE ---
  // Berjalan setiap hari jam 01:00 pagi
  // Tugas: Pindahkan leads yang tidak ada update selama 3 bulan (90 hari) ke arsip
  cron.schedule('0 1 * * *', async () => {
    console.log('Running Auto-Archive Job...');
    
    const ninetyDaysAgo = new Date();
    ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90); // 3 Bulan yang lalu

    try {
      // Cari leads yang aktif DAN updated_at-nya lebih lama dari 90 hari lalu
      const { data, error } = await supabase
        .from('leads')
        .update({ 
            is_archived: true, 
            archived_at: new Date().toISOString(),
            catatan: 'Sistem: Diarsipkan otomatis karena tidak aktif selama 3 bulan.'
        })
        .eq('is_archived', false) // Hanya yang masih aktif
        .lt('updated_at', ninetyDaysAgo.toISOString()) // Less Than (Lebih lama dari) 90 hari lalu
        .select();

      if (error) throw error;

      if (data && data.length > 0) {
        console.log(`✅ Berhasil mengarsipkan otomatis ${data.length} leads tidak aktif.`);
      } else {
        console.log('ℹ️ Tidak ada leads yang perlu diarsipkan hari ini.');
      }
    } catch (err) {
      console.error('❌ Gagal menjalankan Auto-Archive:', err.message);
    }
  });

  // --- JOB 2: AUTO-DELETE PERMANENT ---
  // Berjalan setiap hari jam 02:00 pagi
  // Tugas: Hapus permanen leads yang sudah ada di arsip lebih dari 30 hari
  cron.schedule('0 2 * * *', async () => {
    console.log('Running Auto-Delete Job...');

    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30); // 30 Hari yang lalu

    try {
      const { data, error } = await supabase
        .from('leads')
        .delete()
        .eq('is_archived', true) // Hanya yang statusnya arsip
        .lt('archived_at', thirtyDaysAgo.toISOString()) // Less Than (Lebih lama dari) 30 hari lalu
        .select(); // Select agar kita tahu berapa yang terhapus

      if (error) throw error;

      if (data && data.length > 0) {
        console.log(`🗑️ Berhasil menghapus permanen ${data.length} leads kadaluarsa.`);
      } else {
        console.log('ℹ️ Tidak ada leads kadaluarsa yang perlu dihapus hari ini.');
      }
    } catch (err) {
      console.error('❌ Gagal menjalankan Auto-Delete:', err.message);
    }
  });

  cron.schedule('0 3 * * *', async () => {
    console.log('Running Auto-Delete Announcements...');
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7); // Batas waktu 7 hari

    try {
      const { data, error } = await supabase
        .from('announcements')
        .delete()
        .lt('created_at', sevenDaysAgo.toISOString())
        .select();

      if (error) throw error;
      
      if (data?.length > 0) {
          console.log(`📢 Membersihkan ${data.length} pengumuman lama.`);
      }
    } catch (err) {
      console.error('❌ Auto-Delete Announcements Failed:', err.message);
    }
  });
};

module.exports = initCronJobs;