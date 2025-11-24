const supabase = require('../config/supabaseClient');

const leadsController = {
  // Ambil semua leads (aktif saja)
  getAllLeads: async (req, res) => {
    try {
      const { data, error } = await supabase
        .from('leads')
        .select('*')
        .eq('is_archived', false)
        .order('created_at', { ascending: false });

      if (error) throw error;
      res.json(data);
    } catch (error) {
      console.error("Error getAllLeads:", error.message);
      res.status(500).json({ message: error.message });
    }
  },

  // --- [BARU] Ambil satu lead berdasarkan ID ---
  getLeadById: async (req, res) => {
    const { id } = req.params;
    try {
        const { data, error } = await supabase
            .from('leads')
            .select('*')
            .eq('id', id)
            .single(); // single() memastikan hanya 1 data yang kembali

        if (error) throw error;
        if (!data) return res.status(404).json({ message: "Lead tidak ditemukan" });

        res.json(data);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
  },

  // Ambil leads yang diarsipkan
  getArchivedLeads: async (req, res) => {
    try {
      const { data, error } = await supabase
        .from('leads')
        .select('*')
        .eq('is_archived', true)
        .order('archived_at', { ascending: false });

      if (error) throw error;
      res.json(data);
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  },

  updateLead: async (req, res) => {
    const { id } = req.params;
    const updates = req.body;

    try {
      const { data, error } = await supabase
        .from('leads')
        .update(updates)
        .eq('id', id)
        .select();

      if (error) throw error;
      res.json(data[0]);
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  },

  archiveLead: async (req, res) => {
    const { id } = req.params;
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
      res.json({ message: 'Lead berhasil diarsipkan', data: data[0] });
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  },

  deleteLead: async (req, res) => {
    const { id } = req.params;
    try {
      const { error } = await supabase
        .from('leads')
        .delete()
        .eq('id', id);

      if (error) throw error;
      res.json({ message: 'Lead dihapus permanen' });
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  }
};

module.exports = leadsController;