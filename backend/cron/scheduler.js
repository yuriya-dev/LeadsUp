const cron = require('node-cron');
const supabase = require('../config/supabaseClient');

const initCronJobs = () => {
  console.log('🕒 Sistem Penjadwalan Otomatis (Cron Jobs) Aktif...');

  // --- JOB 1: AUTO-ARCHIVE ---
  // Berjalan setiap hari jam 01:00 pagi
  // Tugas: Pindahkan leads yang tidak ada update selama 2 tahun ke arsip
  cron.schedule('0 1 * * *', async () => {
    console.log('Running Auto-Archive Job...');
    
    const ninetyDaysAgo = new Date();
    ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 730); // 2 tahun yang lalu

    try {
      // Cari leads yang aktif DAN updated_at-nya lebih lama dari 730 hari lalu
      const { data, error } = await supabase
        .from('leads')
        .update({ 
            is_archived: true, 
            archived_at: new Date().toISOString(),
            catatan: 'Sistem: Diarsipkan otomatis karena tidak aktif selama 2 tahun.'
        })
        .eq('is_archived', false) // Hanya yang masih aktif
        .lt('updated_at', ninetyDaysAgo.toISOString()) // Less Than (Lebih lama dari) 730 hari lalu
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

  // --- JOB 2: AUTO-HIDE OLD DATA (PENGGANTI DELETE) ---
  // Berjalan setiap hari jam 02:00 pagi
  // Tugas: Set is_hidden = true untuk leads yang sudah diarsip lebih dari 3 tahun (1095 hari)
  cron.schedule('0 2 * * *', async () => {
    console.log('Running Auto-Hide Job...');

    const twoYearsAgo = new Date();
    twoYearsAgo.setDate(twoYearsAgo.getDate() - 1095); // 2 Tahun (365 * 3)

    try {
      const { data, error } = await supabase
        .from('leads')
        .update({ is_hidden: true }) // Update flag hidden, JANGAN DELETE
        .eq('is_archived', true) // Hanya yang statusnya arsip
        .eq('is_hidden', false) // Hanya yang belum di-hide
        .lt('archived_at', twoYearsAgo.toISOString()) // Lebih lama dari 3 tahun lalu
        .select();

      if (error) throw error;

      if (data && data.length > 0) {
        console.log(`🔒 Berhasil menyembunyikan (hide) ${data.length} leads tua (> 2 tahun).`);
      } else {
        console.log('ℹ️ Tidak ada leads tua yang perlu disembunyikan hari ini.');
      }
    } catch (err) {
      console.error('❌ Gagal menjalankan Auto-Hide:', err.message);
    }
  });

  // --- JOB 3: AUTO-DELETE ANNOUNCEMENTS ---
  // Berjalan setiap hari jam 03:00 pagi
  // Tugas: Hapus pengumuman lama (> 7 hari) agar dashboard tidak penuh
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