const supabase = require('../config/supabaseClient');
const logActivity = require('../utils/logger'); // Pastikan path ini benar
const cache = require('../utils/cacheHelper');

const adminController = {
  // 1. Get Dashboard Stats (Global)
  getDashboardStats: async (req, res) => {
    try {
      const { count: salesCount, error: userError } = await supabase
        .from('users')
        .select('*', { count: 'exact', head: true })
        .eq('role', 'sales');

      if (userError) throw userError;

      const { data: leads, error: leadError } = await supabase
        .from('leads')
        .select('id, status_kontak, ketertarikan, created_at, is_archived')
        .eq('is_archived', false);

      if (leadError) throw leadError;

      const totalLeads = leads.length;
      
      // Logika: Contacted = status 'contacted' OR 'follow-up'
      const contacted = leads.filter(l => ['contacted', 'follow-up'].includes(l.status_kontak)).length;
      
      const interested = leads.filter(l => l.ketertarikan === 'tertarik').length;
      
      // Logika: Conversion Rate = (Tertarik / Dihubungi)
      const conversionRate = contacted > 0 
        ? ((interested / contacted) * 100).toFixed(1) 
        : 0;

      const currentMonth = new Date().getMonth();
      const currentYear = new Date().getFullYear();
      const newLeadsThisMonth = leads.filter(l => {
        const d = new Date(l.created_at);
        return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
      }).length;

      res.json({
        totalSales: salesCount || 0,
        totalLeads,
        contactedLeads: interested, 
        conversionRate,
        newLeadsThisMonth
      });

    } catch (error) {
      console.error("Admin Stats Error:", error.message);
      res.status(500).json({ message: error.message });
    }
  },

  // 2. Get Team Performance (Leaderboard)
  getTeamPerformance: async (req, res) => {
    try {
        const { month, year } = req.query; // Ambil parameter filter

        const { data: sales, error: salesError } = await supabase
            .from('users')
            .select('id, name, email')
            .eq('role', 'sales');
        
        if (salesError) throw salesError;

        // Query Leads dasar
        let leadsQuery = supabase
            .from('leads')
            .select('id, assigned_to, status_kontak, ketertarikan, created_at')
            .not('assigned_to', 'is', null);

        // Terapkan Filter Tanggal jika parameter ada
        if (month && year) {
            // Javascript month 0-11, tapi input user biasanya 1-12.
            // Asumsi input dari frontend adalah 1-12.
            const startDate = new Date(year, month - 1, 1).toISOString();
            
            // Akhir bulan (tanggal 0 bulan berikutnya = hari terakhir bulan ini)
            const endDate = new Date(year, month, 0, 23, 59, 59, 999).toISOString();

            leadsQuery = leadsQuery
                .gte('created_at', startDate)
                .lte('created_at', endDate);
        }

        const { data: leads, error: leadsError } = await leadsQuery;

        if (leadsError) throw leadsError;

        // Query Credits untuk menghitung potential revenue dari pengajuan kredit yang approved
        let creditsQuery = supabase
            .from('credits')
            .select('user_id, jumlah_pengajuan, status, created_at');

        // Terapkan Filter Tanggal yang sama untuk credits
        if (month && year) {
            const startDate = new Date(year, month - 1, 1).toISOString();
            const endDate = new Date(year, month, 0, 23, 59, 59, 999).toISOString();
            
            creditsQuery = creditsQuery
                .gte('created_at', startDate)
                .lte('created_at', endDate);
        }

        const { data: credits, error: creditsError } = await creditsQuery;

        if (creditsError) throw creditsError;

        // Pre-group credits by user_id for O(n) lookup instead of O(n*m)
        const creditsByUser = {};
        credits.forEach(credit => {
            if (credit.status === 'approved') {
                if (!creditsByUser[credit.user_id]) {
                    creditsByUser[credit.user_id] = [];
                }
                creditsByUser[credit.user_id].push(credit);
            }
        });

        const performanceData = sales.map(user => {
            const userLeads = leads.filter(l => l.assigned_to === user.id);
            
            const totalAssigned = userLeads.length;
            const totalContacted = userLeads.filter(l => ['contacted', 'follow-up'].includes(l.status_kontak)).length;
            const totalInterested = userLeads.filter(l => l.ketertarikan === 'tertarik').length;
            
            // Calculate potential revenue from approved credits using pre-grouped data
            const userCredits = creditsByUser[user.id] || [];
            const potentialRevenue = userCredits.reduce((sum, c) => sum + (c.jumlah_pengajuan || 0), 0);

            const conversionRate = totalContacted > 0 
                ? ((totalInterested / totalContacted) * 100).toFixed(0) 
                : 0;

            return {
                id: user.id,
                name: user.name || user.email,
                email: user.email,
                leads_assigned: totalAssigned,
                leads_contacted: totalContacted,
                leads_interested: totalInterested, // Added: interested count
                conversion_rate: parseFloat(conversionRate),
                potential_revenue: potentialRevenue
            };
        });

        // Changed: Sort by interested count (top performer = most interested customers)
        performanceData.sort((a, b) => b.leads_interested - a.leads_interested);

        res.json(performanceData);
    } catch (error) {
        console.error("Performance Error:", error.message);
        res.status(500).json({ message: error.message });
    }
  },

  // 3. Get Audit Logs (Dengan Pagination & Search Server-Side)
  getAuditLogs: async (req, res) => {
    try {
      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 10;
      const search = req.query.search || ''; // Ambil query search

      const from = (page - 1) * limit;
      const to = from + limit - 1;

      // Base query
      let query = supabase
        .from('audit_logs')
        .select('*', { count: 'exact' })
        .order('created_at', { ascending: false });

      // Tambahkan filter pencarian jika ada
      if (search) {
        // Mencari di kolom user_name, action, atau details
        // Syntax .or() Supabase: column.operator.value
        query = query.or(`user_name.ilike.%${search}%,action.ilike.%${search}%,details.ilike.%${search}%`);
      }

      // Eksekusi query dengan pagination
      const { data, count, error } = await query.range(from, to);

      if (error) throw error;

      res.json({
        data,
        pagination: {
            total: count,
            page,
            limit,
            totalPages: Math.ceil(count / limit)
        }
      });
    } catch (error) {
      console.error("Gagal mengambil audit logs:", error.message);
      res.status(500).json({ message: error.message });
    }
  },

  getAnnouncements: async (req, res) => {
    try {
      // Hitung tanggal 7 hari yang lalu
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

      const { data, error } = await supabase
        .from('announcements')
        .select('*')
        .gte('created_at', sevenDaysAgo.toISOString()) // Hanya ambil yang > 7 hari lalu
        .order('created_at', { ascending: false });

      if (error) throw error;
      res.json(data);
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  },

  // Update Pengumuman
  updateAnnouncement: async (req, res) => {
    const { id } = req.params;
    const { title, description, type } = req.body;
    const user = req.user;

    try {
      const { data, error } = await supabase
        .from('announcements')
        .update({ title, description, type })
        .eq('id', id)
        .select();

      if (error) throw error;

      await logActivity(user.id, user.email, 'UPDATE_ANNOUNCEMENT', `Mengedit pengumuman: ${title}`);
      res.json(data[0]);
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  },

  // Delete Pengumuman
  deleteAnnouncement: async (req, res) => {
    const { id } = req.params;
    const user = req.user;

    try {
      const { error } = await supabase.from('announcements').delete().eq('id', id);
      if (error) throw error;

      await logActivity(user.id, user.email, 'DELETE_ANNOUNCEMENT', `Menghapus pengumuman ID: ${id}`);
      res.json({ message: "Pengumuman dihapus" });
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  },

  // Buat Pengumuman
  createAnnouncement: async (req, res) => {
    const { title, description, type } = req.body;
    try {
      const { data, error } = await supabase
        .from('announcements')
        .insert([{ title, description, type }])
        .select();

      if (error) throw error;
      
      // Invalidate cache untuk announcements
      await cache.delete('admin:announcements');
      
      res.status(201).json(data[0]);
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  }
};

module.exports = adminController;