import api from './api';

const adminService = {
  // Statistik Dashboard Utama
  getDashboardStats: async () => {
    const response = await api.get('/admin/stats');
    return response.data;
  },
  
  // Performa Tim Sales
  getTeamPerformance: async (month, year) => {
    const query = (month && year) ? `?month=${month}&year=${year}` : '';
    const response = await api.get(`/admin/performance${query}`);
    return response.data;
  },

  // Ambil Audit Logs
  getAuditLogs: async (page = 1, limit = 10, search = '') => {
    const response = await api.get(`/admin/audit-logs?page=${page}&limit=${limit}&search=${encodeURIComponent(search)}`);
    return response.data;
  },

  // Prune Audit Logs
  pruneLogs: async (days) => {
      const response = await api.delete('/admin/audit-logs', { data: { days } });
      return response.data;
  },

  // Announcements
  getAnnouncements: async () => {
    const response = await api.get('/admin/announcements');
    return response.data;
  },

  createAnnouncement: async (data) => {
    const response = await api.post('/admin/announcements', data);
    return response.data;
  },

  updateAnnouncement: async (id, data) => {
    const response = await api.patch(`/admin/announcements/${id}`, data);
    return response.data;
  },

  deleteAnnouncement: async (id) => {
    const response = await api.delete(`/admin/announcements/${id}`);
    return response.data;
  }
};

export default adminService;