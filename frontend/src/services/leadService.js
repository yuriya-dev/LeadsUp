import api from './api';

const leadService = {
    // Ambil Riwayat Kredit
  getCredits: async () => {
    const response = await api.get('/credits');
    return response.data;
  },
  
  // Update Status Kredit (Untuk Admin)
  updateCreditStatus: async (id, status) => {
    const response = await api.patch(`/credits/${id}/status`, { status });
    return response.data;
  },

  // Ambil semua leads (aktif)
  getAllLeads: async () => {
    const response = await api.get('/leads');
    return response.data;
  },

  // Ambil detail satu lead
  getLeadById: async (id) => {
     const response = await api.get(`/leads/${id}`);
     return response.data;
  },

  // Tugaskan leads manual
  assignLeads: async (leadIds, salesId) => {
    const response = await api.post('/leads/assign', { leadIds, salesId });
    return response.data;
  },

  // Distribusi Otomatis
  autoDistributeLeads: async () => {
    const response = await api.post('/leads/auto-distribute');
    return response.data;
  },

  // Ambil leads arsip
  getArchivedLeads: async () => {
     const response = await api.get('/leads/archived');
     return response.data;
  },

  // Update data lead
  updateLead: async (id, data) => {
     const response = await api.patch(`/leads/${id}`, data);
     return response.data;
  },

  // Arsipkan lead
  archiveLead: async (id) => {
     const response = await api.patch(`/leads/${id}/archive`);
     return response.data;
  },

  // Hapus lead permanen
  deleteLead: async (id) => {
     const response = await api.delete(`/leads/${id}`);
     return response.data;
  },

  // Import Leads CSV
  importLeads: async (leadsData) => {
    const response = await api.post('/leads/import', { leads: leadsData });
    return response.data;
  },

  // Submit Pengajuan Kredit
  submitCredit: async (creditData) => {
    const response = await api.post('/credits', creditData);
    return response.data;
  },

  // Ambil Announcements
  getAnnouncements: async () => {
    const response = await api.get('/announcements');
    return response.data;
  }
};

export default leadService;