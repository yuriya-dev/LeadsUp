const supabase = require('../config/supabaseClient');
const logActivity = require('../utils/logger');

const creditController = {
  // 1. Submit Pengajuan Kredit Baru
  createCredit: async (req, res) => {
    const { 
        lead_id, nama_nasabah, telepon, jenis_kredit, 
        jumlah_pengajuan, tenor, tujuan_kredit, 
        penghasilan_bulanan, catatan 
    } = req.body;
    
    const user = req.user; 

    try {
        const { data, error } = await supabase
            .from('credits')
            .insert([{
                lead_id: lead_id || null,
                user_id: user.id,
                nama_nasabah,
                telepon,
                jenis_kredit,
                jumlah_pengajuan,
                tenor,
                tujuan_kredit,
                penghasilan_bulanan,
                catatan,
                status: 'pending'
            }])
            .select();

        if (error) throw error;

        await logActivity(
            user.id,
            user.email,
            'SUBMIT_CREDIT',
            `Mengajukan kredit ${jenis_kredit} untuk ${nama_nasabah}`
        );

        res.status(201).json({ message: 'Pengajuan kredit berhasil disimpan', data: data[0] });

    } catch (error) {
        console.error("Credit Submit Error:", error.message);
        res.status(500).json({ message: error.message });
    }
  },

  // 2. Ambil Riwayat Kredit
  getCredits: async (req, res) => {
    try {
      const user = req.user;
      
      // Normalisasi role
      const userRole = (user.role || '').trim().toLowerCase();

      let query = supabase
        .from('credits')
        .select('*, users:user_id(name)')
        .order('created_at', { ascending: false });

      // [KEMBALI KE AWAL] Hanya Admin yang bisa lihat semua data. Sales filter by ID.
      if (userRole !== 'admin') {
        query = query.eq('user_id', user.id);
      }

      const { data, error } = await query;

      if (error) throw error;

      const formattedData = data.map(item => ({
        ...item,
        sales_name: item.users ? item.users.name : 'Unknown'
      }));

      res.json(formattedData);
    } catch (error) {
      console.error("Get Credits Error:", error.message);
      res.status(500).json({ message: error.message });
    }
  },

  // 3. Update Status Kredit
  updateCreditStatus: async (req, res) => {
      const { id } = req.params;
      const { status } = req.body; 
      const user = req.user;

      try {
          const { data, error } = await supabase
            .from('credits')
            .update({ status, updated_at: new Date().toISOString() })
            .eq('id', id)
            .select()
            .single(); 
            
          if (error) throw error;
          
          if (status === 'approved' && data.lead_id) {
              await supabase.from('leads').update({
                    ketertarikan: 'tertarik', 
                    saldo: data.jumlah_pengajuan, 
                    updated_at: new Date().toISOString(),
                    catatan: `[SISTEM] Kredit disetujui senilai Rp ${Number(data.jumlah_pengajuan).toLocaleString()}`
                }).eq('id', data.lead_id);

          } else if (status === 'rejected' && data.lead_id) {
               await supabase.from('leads').update({
                   ketertarikan: 'tidak-tertarik',
                   updated_at: new Date().toISOString()
               }).eq('id', data.lead_id);
          }
          
          await logActivity(
              user.id, 
              user.email, 
              'UPDATE_CREDIT', 
              `Mengubah status kredit ID ${id} menjadi ${status}`
          );

          res.json(data);
      } catch (error) {
          console.error("Update Status Error:", error.message);
          res.status(500).json({ message: error.message });
      }
  }
};

module.exports = creditController;