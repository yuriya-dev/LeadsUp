import api from './api';

const adminService = {
  // Statistik Dashboard Utama
  getDashboardStats: async () => {
    const response = await api.get('/admin/stats');
    return response.data;
  },
  
  // Performa Tim Sales
  getTeamPerformance: async () => {
    const response = await api.get('/admin/performance');
    return response.data;
  },

  // Ambil Audit Logs
  getAuditLogs: async () => {
    const response = await api.get('/admin/audit-logs');
    return response.data;
  },

  pruneLogs: async (days) => {
    const response = await api.delete('/admin/audit-logs', { data: { days } });
    return response.data;
  }
};

export default adminService;