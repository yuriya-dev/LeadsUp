const supabase = require('../config/supabaseClient');
const waService = require('../services/whatsappService');
const logActivity = require('../utils/logger');

const campaignController = {
  // Kirim Broadcast
  sendBroadcast: async (req, res) => {
    const { title, message, target_priority } = req.body;
    const user = req.user;

    if (!message || !title) {
        return res.status(400).json({ message: "Judul dan Pesan tidak boleh kosong" });
    }

    try {
      // 1. Filter Target Audience dari database Leads
      let query = supabase
        .from('leads')
        .select('id, nama, telepon')
        .eq('is_archived', false)
        .eq('is_hidden', false);

      // Filter berdasarkan prioritas jika dipilih
      if (target_priority && target_priority !== 'all') {
        query = query.eq('prioritas', target_priority);
      }

      const { data: targets, error } = await query;
      
      if (error) throw error;
      
      if (!targets || targets.length === 0) {
          return res.status(404).json({ message: "Tidak ada leads yang sesuai kriteria target." });
      }

      // 2. Kirim WA (Proses di background service)
      const sentCount = await waService.broadcastMessage(targets, message);

      // 3. Simpan Riwayat Campaign
      const { error: campaignError } = await supabase.from('campaigns').insert([{
          title,
          message,
          target_count: sentCount,
          target_priority: target_priority || 'all',
          created_by: user.id
      }]);

      if (campaignError) console.error("Gagal simpan campaign history:", campaignError);

      // 4. Catat Log Aktivitas Admin
      await logActivity(
          user.id, 
          user.email, 
          'BROADCAST_WA', 
          `Mengirim broadcast "${title}" ke ${sentCount} nasabah.`
      );

      res.json({ 
          message: `Broadcast berhasil dikirim ke ${sentCount} nasabah.`, 
          count: sentCount 
      });

    } catch (error) {
      console.error("Broadcast Error:", error);
      res.status(500).json({ message: error.message });
    }
  },

  // Ambil Riwayat Campaign
  getCampaignHistory: async (req, res) => {
      try {
          const { data, error } = await supabase
            .from('campaigns')
            .select('*')
            .order('sent_at', { ascending: false })
            .limit(20);

          if (error) throw error;
          res.json(data);
      } catch (error) {
          res.status(500).json({ message: error.message });
      }
  }
};

module.exports = campaignController;