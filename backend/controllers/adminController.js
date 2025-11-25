const supabase = require('../config/supabaseClient');
const logActivity = require('../utils/logger');

const adminController = {
  // Get Dashboard Stats
  getDashboardStats: async (req, res) => {
    try {
      // 1. Hitung Total Sales Agent
      const { count: salesCount, error: userError } = await supabase
        .from('users')
        .select('*', { count: 'exact', head: true })
        .eq('role', 'sales');

      if (userError) throw userError;

      // 2. Ambil Semua Leads (Aktif) untuk Agregasi
      const { data: leads, error: leadError } = await supabase
        .from('leads')
        .select('id, status_kontak, prioritas, created_at, updated_at, is_archived')
        .eq('is_archived', false);

      if (leadError) throw leadError;

      // 3. Hitung Metrik Manual dari Data Leads
      const totalLeads = leads.length;
      const contacted = leads.filter(l => ['contacted', 'follow-up'].includes(l.status_kontak)).length;
      
      // Konversi Rate Global
      const conversionRate = totalLeads > 0 
        ? ((contacted / totalLeads) * 100).toFixed(1) 
        : 0;

      // Leads Baru Bulan Ini
      const currentMonth = new Date().getMonth();
      const currentYear = new Date().getFullYear();
      const newLeadsThisMonth = leads.filter(l => {
        const d = new Date(l.created_at);
        return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
      }).length;

      res.json({
        totalSales: salesCount || 0,
        totalLeads,
        contactedLeads: contacted,
        conversionRate,
        newLeadsThisMonth
      });

    } catch (error) {
      console.error("Admin Stats Error:", error.message);
      res.status(500).json({ message: error.message });
    }
  },

  // Get Team Performance
  getTeamPerformance: async (req, res) => {
    try {
        const { data: sales, error: salesError } = await supabase
            .from('users')
            .select('id, name, email')
            .eq('role', 'sales');
        
        if (salesError) throw salesError;

        const { data: leads, error: leadsError } = await supabase
            .from('leads')
            .select('id, assigned_to, status_kontak, ketertarikan, saldo')
            .not('assigned_to', 'is', null);

        if (leadsError) throw leadsError;

        const performanceData = sales.map(user => {
            const userLeads = leads.filter(l => l.assigned_to === user.id);
            
            const totalAssigned = userLeads.length;
            const totalContacted = userLeads.filter(l => ['contacted', 'follow-up'].includes(l.status_kontak)).length;
            
            // [PERBAIKAN] Definisi "Converted" = Status Ketertarikan 'tertarik'
            const totalConverted = userLeads.filter(l => l.ketertarikan === 'tertarik').length;
            
            const potentialRevenue = userLeads
                .filter(l => l.ketertarikan === 'tertarik')
                .reduce((sum, l) => sum + (l.saldo || 0), 0);

            // [PERBAIKAN] Rate = Converted / Assigned
            const conversionRate = totalAssigned > 0 
                ? ((totalConverted / totalAssigned) * 100).toFixed(0) 
                : 0;

            return {
                id: user.id,
                name: user.name || user.email,
                email: user.email,
                leads_assigned: totalAssigned,
                leads_contacted: totalContacted,
                leads_converted: totalConverted, // Field baru yang dicari frontend
                conversion_rate: parseFloat(conversionRate),
                potential_revenue: potentialRevenue
            };
        });

        performanceData.sort((a, b) => b.potential_revenue - a.potential_revenue);

        res.json(performanceData);
    } catch (error) {
        console.error("Performance Error:", error);
        res.status(500).json({ message: error.message });
    }
  },
  // Ambil Data Audit Log
  getAuditLogs: async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('audit_logs')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(100); // Batasi 100 log terakhir agar ringan
  
    if (error) throw error;
  
    res.json(data);
  } catch (error) {
    console.error("Gagal mengambil audit logs:", error.message);
    res.status(500).json({ message: error.message });
  }
  },
  
  // Helper untuk mencatat log (Internal use)
  logActivity: async (userId, userName, action, details) => {
    await supabase.from('audit_logs').insert([{
        user_id: userId,
        user_name: userName,
        action,
        details
    }]);
  },

    // Bersihkan Log Lama
  pruneAuditLogs: async (req, res) => {
    const { days } = req.body; // Misal: 30, 90, atau 365 hari
    const adminUser = req.user;

    // Validasi input dasar
    if (!days || days < 7) {
        return res.status(400).json({ message: "Batas waktu minimal adalah 7 hari demi keamanan data." });
    }

    try {
      // Hitung tanggal batas (cutoff date)
      const cutoffDate = new Date();
      cutoffDate.setDate(cutoffDate.getDate() - days);

      // Hapus log yang created_at < cutoffDate
      const { data, error } = await supabase
        .from('audit_logs')
        .delete()
        .lt('created_at', cutoffDate.toISOString())
        .select();

      if (error) throw error;

      const deletedCount = data.length;

      // PENTING: Catat siapa yang menghapus log ini (Logception!)
      // Log penghapusan ini akan menjadi log baru yang tidak ikut terhapus
      await logActivity(
          adminUser.id, 
          adminUser.email, 
          'PRUNE_LOGS', 
          `Menghapus ${deletedCount} baris log aktivitas yang lebih tua dari ${days} hari.`
      );

      res.json({ message: `Berhasil membersihkan ${deletedCount} data log lama.`, count: deletedCount });

    } catch (error) {
      console.error("Prune Logs Error:", error.message);
      res.status(500).json({ message: error.message });
    }
  },
};


module.exports = adminController;