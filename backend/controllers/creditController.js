const supabase = require('../config/supabaseClient');
const logActivity = require('../utils/logger');

const creditController = {
  // Submit Pengajuan Kredit Baru
  createCredit: async (req, res) => {
    const { 
        lead_id, 
        nama_nasabah, 
        telepon, 
        jenis_kredit, 
        jumlah_pengajuan, 
        tenor, 
        tujuan_kredit, 
        penghasilan_bulanan, 
        catatan 
    } = req.body;
    
    const user = req.user; // Dari token auth

    try {
        // 1. Simpan data lengkap ke tabel 'credits' (Arsip Pengajuan)
        const { data: creditData, error: creditError } = await supabase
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
                catatan
            }])
            .select();

        if (creditError) throw creditError;

        // 2. [LOGIKA BARU] Update Data Lead Terkait
        // Agar muncul di Dashboard Admin sebagai "Potensi Revenue" & "Converted"
        if (lead_id) {
            const { error: leadUpdateError } = await supabase
                .from('leads')
                .update({
                    ketertarikan: 'tertarik',    // Menandakan lead berhasil dikonversi (Closing)
                    saldo: jumlah_pengajuan,     // Mengisi Potensi Revenue dengan Nilai Kredit
                    updated_at: new Date().toISOString()
                })
                .eq('id', lead_id);

            if (leadUpdateError) {
                console.warn("Gagal update status lead:", leadUpdateError.message);
                // Tidak throw error agar pengajuan tetap dianggap sukses meski update status gagal
            }
        }

        // 3. Catat Log Aktivitas
        await logActivity(
            user.id,
            user.email,
            'SUBMIT_CREDIT',
            `Mengajukan kredit ${jenis_kredit} untuk ${nama_nasabah} senilai Rp ${Number(jumlah_pengajuan).toLocaleString()}`
        );

        res.status(201).json({ message: 'Pengajuan kredit berhasil disimpan', data: creditData[0] });

    } catch (error) {
        console.error("Credit Submit Error:", error.message);
        res.status(500).json({ message: error.message });
    }
  }
};

module.exports = creditController;