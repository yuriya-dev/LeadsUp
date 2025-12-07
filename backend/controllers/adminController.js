const supabase = require('../config/supabaseClient');
const logActivity = require('../utils/logger'); // Pastikan path ini benar
const cache = require('../utils/cacheHelper');

const adminController = {
  // 1. Get Dashboard Stats (Global)
  getDashboardStats: async (req, res) => {
    const cacheKey = 'admin:dashboard:stats';

    try {
      // Cek cache terlebih dahulu
      const cachedData = await cache.get(cacheKey);
      if (cachedData) {
        return res.json(cachedData);
      }

      // Hitung Total Sales Agent
      const { count: salesCount, error: userError } = await supabase
        .from('users')
        .select('*', { count: 'exact', head: true })
        .eq('role', 'sales');

      if (userError) throw userError;

      // Ambil Semua Leads (Aktif) untuk Agregasi
      const { data: leads, error: leadError } = await supabase
        .from('leads')
        .select('id, status_kontak, ketertarikan, created_at, is_archived')
        .eq('is_archived', false);

      if (leadError) throw leadError;

      const totalLeads = leads.length;
      const contacted = leads.filter(l => ['contacted', 'follow-up'].includes(l.status_kontak)).length;
      const interested = leads.filter(l => l.ketertarikan === 'tertarik').length;
      
      // Konversi Rate Global (Tertarik / Total Leads)
      const conversionRate = totalLeads > 0 
        ? ((interested / totalLeads) * 100).toFixed(1) 
        : 0;

      // Leads Baru Bulan Ini
      const currentMonth = new Date().getMonth();
      const currentYear = new Date().getFullYear();
      const newLeadsThisMonth = leads.filter(l => {
        const d = new Date(l.created_at);
        return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
      }).length;

      const stats = {
        totalSales: salesCount || 0,
        totalLeads,
        contactedLeads: interested, // Jumlah yang tertarik/closed
        conversionRate,
        newLeadsThisMonth
      };

      // Simpan ke cache (TTL 10 menit)
      await cache.set(cacheKey, stats, 600);

      res.json(stats);

    } catch (error) {
      console.error("Admin Stats Error:", error.message);
      res.status(500).json({ message: error.message });
    }
  },

  // 2. Get Team Performance (Leaderboard)
  getTeamPerformance: async (req, res) => {
    const cacheKey = 'admin:team:performance';

    try {
        // Cek cache terlebih dahulu
        const cachedData = await cache.get(cacheKey);
        if (cachedData) {
          return res.json(cachedData);
        }

        // Ambil Sales
        const { data: sales, error: salesError } = await supabase
            .from('users')
            .select('id, name, email')
            .eq('role', 'sales');
        
        if (salesError) throw salesError;

        // Ambil Leads yang sudah di-assign
        const { data: leads, error: leadsError } = await supabase
            .from('leads')
            .select('id, assigned_to, status_kontak, ketertarikan, saldo')
            .not('assigned_to', 'is', null);

        if (leadsError) throw leadsError;

        // Hitung metrik per sales
        const performanceData = sales.map(user => {
            const userLeads = leads.filter(l => l.assigned_to === user.id);
            
            const totalAssigned = userLeads.length;
            const totalContacted = userLeads.filter(l => ['contacted', 'follow-up'].includes(l.status_kontak)).length;
            const totalConverted = userLeads.filter(l => l.ketertarikan === 'tertarik').length;
            
            const potentialRevenue = userLeads
                .filter(l => l.ketertarikan === 'tertarik')
                .reduce((sum, l) => sum + (l.saldo || 0), 0);

            // Conversion Rate: (Tertarik / Assigned) * 100
            const conversionRate = totalAssigned > 0 
                ? ((totalConverted / totalAssigned) * 100).toFixed(0) 
                : 0;

            return {
                id: user.id,
                name: user.name || user.email,
                email: user.email,
                leads_assigned: totalAssigned,
                leads_contacted: totalContacted,
                leads_converted: totalConverted,
                conversion_rate: parseFloat(conversionRate),
                potential_revenue: potentialRevenue
            };
        });

        // Urutkan berdasarkan revenue tertinggi
        performanceData.sort((a, b) => b.potential_revenue - a.potential_revenue);

        // Simpan ke cache (TTL 10 menit)
        await cache.set(cacheKey, performanceData, 600);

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