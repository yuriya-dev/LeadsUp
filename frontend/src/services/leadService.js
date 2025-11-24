import api from './api';

const leadService = {
  // Ambil semua leads aktif
  getAllLeads: async () => {
    const response = await api.get('/leads');
    return response.data;
  },

  // [BARU] Ambil satu lead berdasarkan ID
  getLeadById: async (id) => {
    const response = await api.get(`/leads/${id}`);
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
  }
};

export default leadService;