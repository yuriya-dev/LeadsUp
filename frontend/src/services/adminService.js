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

  // [PENTING] Fungsi ini yang hilang sebelumnya
  getAuditLogs: async () => {
    const response = await api.get('/admin/audit-logs');
    return response.data;
  }
};

export default adminService;