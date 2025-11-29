const supabase = require('../config/supabaseClient');
const logActivity = require('../utils/logger');
const cache = require('../utils/cache');

const leadsController = {
  getAllLeads: async (req, res) => {
    try {
      const user = req.user;
      const cacheKey = `leads:${user.role}:${user.id}`;

      // Cek cache terlebih dahulu
      const cachedData = await cache.get(cacheKey);
      if (cachedData) {
        return res.json(cachedData);
      }

      let query = supabase
        .from('leads')
        .select(`
            *,
            users (
                name
            )
        `)
        .eq('is_archived', false)
        .order('created_at', { ascending: false });

      // Filter Hak Akses
      // Jika user BUKAN admin, hanya tampilkan leads yang ditugaskan padanya
      if (user.role !== 'admin') {
        query = query.eq('assigned_to', user.id);
      }

      const { data, error } = await query;

      if (error) {
          console.error("Supabase Query Error:", error);
          throw error;
      }
      
      const formattedData = data.map(lead => ({
        ...lead,
        sales_name: lead.users ? (Array.isArray(lead.users) ? lead.users[0]?.name : lead.users.name) : 'Belum Ditugaskan'
      }));

      // Simpan ke cache (TTL 5 menit)
      await cache.set(cacheKey, formattedData, 300);

      res.json(formattedData);
    } catch (error) {
      console.error("Error getAllLeads:", error.message);
      res.status(500).json({ message: error.message });
    }
  },
  
  assignLeads: async (req, res) => {
    const { leadIds, salesId } = req.body;
    const adminUser = req.user; 

    if (!leadIds || leadIds.length === 0 || !salesId) {
        return res.status(400).json({ message: "Data tidak lengkap" });
    }

    try {
      const { data, error } = await supabase
        .from('leads')
        .update({ 
            assigned_to: salesId,
            updated_at: new Date().toISOString()
        })
        .in('id', leadIds)
        .select();

      if (error) throw error;

      // Invalidate cache untuk leads
      await cache.invalidate('leads:*');

      await logActivity(
          adminUser?.id, 
          adminUser?.email, 
          'ASSIGN_LEAD', 
          `Menugaskan ${data.length} leads ke Sales ID: ${salesId}`
      );

      res.json({ message: `Berhasil menugaskan ${data.length} leads.`, data });
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  },

    // Distribusi Otomatis (Round Robin / Rata)
  autoDistributeLeads: async (req, res) => {
    const adminUser = req.user;

    try {
      // 1. Ambil semua Leads yang belum di-assign (Unassigned)
      const { data: unassignedLeads, error: leadsError } = await supabase
        .from('leads')
        .select('id')
        .is('assigned_to', null)
        .eq('is_archived', false); // Jangan distribusikan yang arsip

      if (leadsError) throw leadsError;

      if (!unassignedLeads || unassignedLeads.length === 0) {
        return res.status(400).json({ message: "Tidak ada leads yang perlu didistribusikan." });
      }

      // 2. Ambil semua Sales Agent
      const { data: agents, error: agentsError } = await supabase
        .from('users')
        .select('id, name')
        .eq('role', 'sales');

      if (agentsError) throw agentsError;

      if (!agents || agents.length === 0) {
        return res.status(400).json({ message: "Tidak ada sales agent yang tersedia." });
      }

      // 3. Algoritma Distribusi (Membagi rata)
      const totalLeads = unassignedLeads.length;
      const totalAgents = agents.length;
      let leadsProcessed = 0;

      // Kita akan melakukan update per agent (Batch Update) agar hemat request
      // Hitung berapa leads per agent (misal 100 leads, 3 agent = ~33 per agent)
      const chunkSize = Math.ceil(totalLeads / totalAgents);

      // Array Promises untuk menjalankan update secara paralel
      const updatePromises = agents.map((agent, index) => {
        // Ambil potongan array leads untuk agent ini
        const start = index * chunkSize;
        const end = start + chunkSize;
        const leadsForAgent = unassignedLeads.slice(start, end);
        const leadIds = leadsForAgent.map(l => l.id);

        if (leadIds.length === 0) return Promise.resolve(); // Skip jika kosong

        leadsProcessed += leadIds.length;

        // Update DB: Set assigned_to = agent.id untuk list ID tersebut
        return supabase
          .from('leads')
          .update({ 
            assigned_to: agent.id,
            updated_at: new Date().toISOString()
          })
          .in('id', leadIds);
      });

      // Tunggu semua update selesai
      await Promise.all(updatePromises);

      // Invalidate cache untuk leads
      await cache.invalidate('leads:*');

      // 4. Catat Log
      await logActivity(
        adminUser.id,
        adminUser.email,
        'AUTO_DISTRIBUTE',
        `Mendistribusikan otomatis ${leadsProcessed} leads kepada ${totalAgents} sales agent.`
      );

      res.json({ 
        message: `Sukses mendistribusikan ${leadsProcessed} leads kepada ${totalAgents} sales.`,
        distributed_count: leadsProcessed 
      });

    } catch (error) {
      console.error("Auto Distribute Error:", error.message);
      res.status(500).json({ message: error.message });
    }
  },

  importLeads: async (req, res) => {
    const { leads } = req.body; 
    const user = req.user;

    if (!leads || !Array.isArray(leads) || leads.length === 0) {
        return res.status(400).json({ message: "Data leads kosong atau format salah." });
    }

    try {
      const formattedLeads = leads.map(lead => ({
          // Field Wajib
          nama: lead.nama,
          telepon: lead.telepon,
          
          // Field Data Diri Lengkap (Ambil dari hasil parsing CSV)
          umur: lead.umur ? parseInt(lead.umur) : null,
          jenis_kelamin: lead.jenis_kelamin || '-',
          pekerjaan: lead.pekerjaan || 'Lainnya',
          sektor_industri: lead.sektor_industri || '-',
          status_pernikahan: lead.status_pernikahan || '-',
          domisili: lead.domisili || '-',
          
          // Field Sistem (Default)
          prioritas: lead.prioritas ? lead.prioritas.toLowerCase() : 'medium',
          probabilitas_ml: lead.probabilitas_ml ? parseInt(lead.probabilitas_ml) : 50,
          saldo: lead.saldo ? parseFloat(lead.saldo) : 0,
          status_kontak: 'not-contacted',
          assigned_to: null,
          is_archived: false,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
      }));

      const { data, error } = await supabase
        .from('leads')
        .insert(formattedLeads)
        .select();

      if (error) throw error;

      // Invalidate cache untuk leads
      await cache.invalidate('leads:*');

      await logActivity(
          user?.id, 
          user?.email, 
          'IMPORT_LEADS', 
          `Mengimport ${data.length} leads baru via CSV`
      );

      res.status(201).json({ message: `Berhasil mengimport ${data.length} leads.`, count: data.length });
    } catch (error) {
      console.error("Import Error:", error.message);
      res.status(500).json({ message: error.message });
    }
  },

  getLeadById: async (req, res) => {
    const { id } = req.params;
    const cacheKey = `lead:${id}`;

    try {
        // Cek cache terlebih dahulu
        const cachedData = await cache.get(cacheKey);
        if (cachedData) {
          return res.json(cachedData);
        }

        const { data, error } = await supabase
            .from('leads')
            .select('*')
            .eq('id', id)
            .single();

        if (error) throw error;
        if (!data) return res.status(404).json({ message: "Lead tidak ditemukan" });

        // Simpan ke cache (TTL 10 menit)
        await cache.set(cacheKey, data, 600);

        res.json(data);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
  },

  getArchivedLeads: async (req, res) => {
    const cacheKey = 'leads:archived';

    try {
      // Cek cache terlebih dahulu
      const cachedData = await cache.get(cacheKey);
      if (cachedData) {
        return res.json(cachedData);
      }

      const { data, error } = await supabase
        .from('leads')
        .select('*')
        .eq('is_archived', true)
        .order('archived_at', { ascending: false });

      if (error) throw error;

      // Simpan ke cache (TTL 5 menit)
      await cache.set(cacheKey, data, 300);

      res.json(data);
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  },

  updateLead: async (req, res) => {
    const { id } = req.params;
    const updates = req.body;
    const user = req.user;

    try {
      const { data, error } = await supabase
        .from('leads')
        .update(updates)
        .eq('id', id)
        .select();

      if (error) throw error;

      // Invalidate cache untuk lead ini dan leads list
      await cache.delete(`lead:${id}`);
      await cache.invalidate('leads:*');

      await logActivity(
          user?.id, 
          user?.email, 
          'UPDATE_LEAD', 
          `Mengupdate lead ID: ${id}`
      );

      res.json(data[0]);
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  },

  archiveLead: async (req, res) => {
    const { id } = req.params;
    const user = req.user;

    try {
      const { data, error } = await supabase
        .from('leads')
        .update({ 
          is_archived: true, 
          archived_at: new Date().toISOString() 
        })
        .eq('id', id)
        .select();

      if (error) throw error;

      // Invalidate cache untuk lead ini dan leads list
      await cache.delete(`lead:${id}`);
      await cache.invalidate('leads:*');
      await cache.delete('leads:archived');

      await logActivity(user?.id, user?.email, 'ARCHIVE_LEAD', `Mengarsipkan lead ID: ${id}`);

      res.json({ message: 'Lead berhasil diarsipkan', data: data[0] });
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  },

  deleteLead: async (req, res) => {
    const { id } = req.params;
    const user = req.user;

    try {
      const { error } = await supabase
        .from('leads')
        .delete()
        .eq('id', id);

      if (error) throw error;

      // Invalidate cache untuk lead ini dan leads list
      await cache.delete(`lead:${id}`);
      await cache.invalidate('leads:*');

      await logActivity(user?.id, user?.email, 'DELETE_LEAD', `Menghapus permanen lead ID: ${id}`);

      res.json({ message: 'Lead dihapus permanen' });
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  }
};

module.exports = leadsController;