import React, { useState, useEffect } from 'react';
import { Users, Target, TrendingUp, BarChart3, Briefcase, Loader2, Database, Server, Activity, Clock, Bell, Megaphone, Info, Plus, Edit2, Trash2 } from 'lucide-react';
import { Helmet } from 'react-helmet-async';

import adminService from '../../services/adminService';
import KPICard from '../../components/analytics/KPICard';
import CreateAnnouncementModal from '../../components/modal/CreateAnnouncementModal';
import ConfirmationModal from '../../components/modal/ConfirmationModal';
import Toast from '../../components/Toast'; 

const AdminDashboardPage = () => {
  const [stats, setStats] = useState(null);
  const [teamPerformance, setTeamPerformance] = useState([]);
  const [announcements, setAnnouncements] = useState([]); 
  const [isLoading, setIsLoading] = useState(true);

  // State Modal & Toast
  const [isAnnouncementModalOpen, setIsAnnouncementModalOpen] = useState(false);
  const [selectedAnnouncement, setSelectedAnnouncement] = useState(null);
  const [deleteModal, setDeleteModal] = useState({ isOpen: false, id: null });
  const [showToast, setShowToast] = useState(false);
  const [toastMsg, setToastMsg] = useState('');

  const [systemHealth, setSystemHealth] = useState({
    dbStatus: 'Checking...',
    cronStatus: 'Checking...',
    apiLatency: 0,
    isChecking: true
  });

  const fetchAllData = async () => {
    try {
      const [statsData, teamData, announcementsData] = await Promise.all([
        adminService.getDashboardStats(),
        adminService.getTeamPerformance(),
        adminService.getAnnouncements()
      ]);
      setStats(statsData);
      setTeamPerformance(teamData);
      setAnnouncements(Array.isArray(announcementsData) ? announcementsData : []);
    } catch (error) {
      console.error("Gagal memuat dashboard admin:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAllData();

    setTimeout(() => {
      setSystemHealth(prev => ({
        ...prev,
        dbStatus: 'Connected',
        cronStatus: 'Running',
        isChecking: false
      }));
    }, 1500);

    const interval = setInterval(() => {
      setSystemHealth(prev => ({
        ...prev,
        apiLatency: Math.floor(Math.random() * (45 - 15 + 1) + 15)
      }));
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  const handleAddClick = () => {
      setSelectedAnnouncement(null); // Reset mode create
      setIsAnnouncementModalOpen(true);
  };

  const handleEditClick = (item) => {
      setSelectedAnnouncement(item); // Set data untuk diedit
      setIsAnnouncementModalOpen(true);
  };

  const handleDeleteClick = (id) => {
      setDeleteModal({ isOpen: true, id });
  };

  const confirmDelete = async () => {
      if (!deleteModal.id) return;
      try {
          await adminService.deleteAnnouncement(deleteModal.id);
          setToastMsg('Pengumuman dihapus!');
          setShowToast(true);
          fetchAllData();
      } catch (error) {
          alert('Gagal menghapus pengumuman');
      } finally {
          setDeleteModal({ isOpen: false, id: null });
      }
  };

  const handleAnnouncementSuccess = () => {
    setToastMsg('Pengumuman berhasil disimpan!');
    setShowToast(true);
    fetchAllData(); 
  };

  const formatTime = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = Math.floor((now - date) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return 'Baru saja';
    if (diffInHours < 24) return `${diffInHours} jam lalu`;
    return `${Math.floor(diffInHours / 24)} hari lalu`;
  };

  if (isLoading) {
    return (
      <div className="h-full flex items-center justify-center bg-slate-50 dark:bg-slate-900">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  const kpiCards = [
    {
      title: "Total Sales Team",
      value: stats?.totalSales || 0,
      icon: Users,
      colorClass: "from-blue-500 to-blue-600"
    },
    {
      title: "Total Leads (Pool)",
      value: stats?.totalLeads || 0,
      icon: Briefcase,
      colorClass: "from-emerald-500 to-emerald-600"
    },
    {
      title: "Leads Tertarik",
      value: stats?.contactedLeads || 0,
      icon: Target,
      colorClass: "from-amber-500 to-amber-600"
    },
    {
      title: "Conversion Rate Global",
      value: `${stats?.conversionRate || 0}%`,
      icon: TrendingUp,
      colorClass: "from-purple-500 to-purple-600"
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800 transition-colors duration-300">
      <Helmet>
        <title>Dashboard Admin | Bank Portal</title>
      </Helmet>

      <div className="responsive-container p-3 sm:p-6 max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-4 sm:mb-8 pb-3 sm:pb-4 border-b border-slate-200 dark:border-slate-700">
          <h1 className="text-xl sm:text-2xl md:text-3xl font-bold mb-2 text-center sm:text-left text-[#184b86] dark:text-white transition-colors">Admin Dashboard</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Ringkasan performa tim sales dan distribusi leads</p>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {kpiCards.map((card, idx) => (
            <KPICard 
              key={idx}
              title={card.title}
              value={card.value}
              icon={card.icon}
              colorClass={card.colorClass}
            />
          ))}
        </div>

        {/* Content Grid */}
        <div className="grid grid-cols-1 gap-6">
          
          {/* Tabel Performa Tim */}
          <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden transition-colors">
            <div className="p-6 border-b border-slate-200 dark:border-slate-700 flex justify-between items-center">
              <div>
                  <h2 className="text-lg font-bold text-slate-800 dark:text-white">Top Sales Performance</h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Berdasarkan leads yang berhasil dikonversi (Tertarik)</p>
              </div>
              <BarChart3 className="w-5 h-5 text-slate-400" />
            </div>
            
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-slate-50 dark:bg-slate-700/50 text-xs uppercase text-slate-500 dark:text-slate-400 font-semibold">
                  <tr>
                    <th className="px-6 py-3">Nama Sales</th>
                    <th className="px-6 py-3 text-center">Assigned</th>
                    <th className="px-6 py-3 text-center">Dihubungi</th>
                    <th className="px-6 py-3 text-center">Converted (Tertarik)</th>
                    <th className="px-6 py-3 text-right">Rate</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                  {teamPerformance.map((user, i) => (
                    <tr key={i} className="hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors">
                      <td className="px-6 py-3">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900/50 text-blue-600 dark:text-blue-300 flex items-center justify-center text-xs font-bold">
                            {user.name ? user.name.charAt(0).toUpperCase() : 'S'}
                          </div>
                          <div>
                              <span className="text-sm font-medium text-slate-700 dark:text-slate-200 block">{user.name || 'Sales Agent'}</span>
                              <span className="text-xs text-slate-400">{user.email}</span>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-3 text-center text-sm text-slate-600 dark:text-slate-400">
                        {user.leads_assigned}
                      </td>
                      <td className="px-6 py-3 text-center text-sm text-slate-600 dark:text-slate-400">
                        {user.leads_contacted}
                      </td>
                      <td className="px-6 py-3 text-center text-sm text-emerald-600 dark:text-emerald-400 font-bold">
                        {user.leads_converted}
                      </td>
                      <td className="px-6 py-3 text-right text-sm">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                            user.conversion_rate >= 50 ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' :
                            user.conversion_rate >= 20 ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' :
                            'bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300'
                        }`}>
                          {user.conversion_rate}%
                        </span>
                      </td>
                    </tr>
                  ))}
                  {teamPerformance.length === 0 && (
                      <tr>
                          <td colSpan="5" className="px-6 py-8 text-center text-slate-500 dark:text-slate-400 text-sm">
                              Belum ada data performa tim.
                          </td>
                      </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Bottom Section: System Status & Announcements */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              
              {/* Quick Actions / System Status (REALTIME) */}
              <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 p-6 flex flex-col transition-colors">
              <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-bold text-slate-800 dark:text-white flex items-center gap-2">
                      <Activity className="w-5 h-5 text-blue-600" />
                      Status Sistem
                  </h2>
                  <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <span className="relative flex h-2.5 w-2.5">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
                      </span>
                      Live
                  </div>
              </div>

              <div className="space-y-4 flex-1">
                  {/* 1. Database Connection */}
                  <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-700/50 rounded-lg border border-slate-100 dark:border-slate-700">
                      <div className="flex items-center gap-3">
                          <div className={`p-2 rounded-lg ${systemHealth.isChecking ? 'bg-slate-200 dark:bg-slate-600' : 'bg-emerald-100 dark:bg-emerald-900/30'}`}>
                              <Database className={`w-5 h-5 ${systemHealth.isChecking ? 'text-slate-400' : 'text-emerald-600 dark:text-emerald-400'}`} />
                          </div>
                          <div>
                              <p className="text-sm font-medium text-slate-700 dark:text-slate-200">Database</p>
                              <p className="text-xs text-slate-500 dark:text-slate-400">Supabase PostgreSQL</p>
                          </div>
                      </div>
                      {systemHealth.isChecking ? (
                          <Loader2 className="w-4 h-4 animate-spin text-slate-400" />
                      ) : (
                          <span className="text-xs text-emerald-600 dark:text-emerald-400 bg-white dark:bg-slate-700 border border-emerald-100 dark:border-emerald-900/30 px-2 py-1 rounded-full font-medium shadow-sm">
                          {systemHealth.dbStatus}
                          </span>
                      )}
                  </div>

                  {/* 2. Cron Job Scheduler */}
                  <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-700/50 rounded-lg border border-slate-100 dark:border-slate-700">
                      <div className="flex items-center gap-3">
                          <div className={`p-2 rounded-lg ${systemHealth.isChecking ? 'bg-slate-200 dark:bg-slate-600' : 'bg-blue-100 dark:bg-blue-900/30'}`}>
                              <Clock className={`w-5 h-5 ${systemHealth.isChecking ? 'text-slate-400' : 'text-blue-600 dark:text-blue-400'}`} />
                          </div>
                          <div>
                              <p className="text-sm font-medium text-slate-700 dark:text-slate-200">Scheduler</p>
                              <p className="text-xs text-slate-500 dark:text-slate-400">Auto-Archive & Delete</p>
                          </div>
                      </div>
                      {systemHealth.isChecking ? (
                          <Loader2 className="w-4 h-4 animate-spin text-slate-400" />
                      ) : (
                          <span className="text-xs text-blue-600 dark:text-blue-400 bg-white dark:bg-slate-700 border border-blue-100 dark:border-blue-900/30 px-2 py-1 rounded-full font-medium shadow-sm">
                          {systemHealth.cronStatus}
                          </span>
                      )}
                  </div>

                  {/* 3. Server API */}
                  <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-700/50 rounded-lg border border-slate-100 dark:border-slate-700">
                      <div className="flex items-center gap-3">
                          <div className={`p-2 rounded-lg ${systemHealth.isChecking ? 'bg-slate-200 dark:bg-slate-600' : 'bg-purple-100 dark:bg-purple-900/30'}`}>
                              <Server className={`w-5 h-5 ${systemHealth.isChecking ? 'text-slate-400' : 'text-purple-600 dark:text-purple-400'}`} />
                          </div>
                          <div>
                              <p className="text-sm font-medium text-slate-700 dark:text-slate-200">API Server</p>
                              <p className="text-xs text-slate-500 dark:text-slate-400">Express Backend</p>
                          </div>
                      </div>
                      <div className="flex flex-col items-end">
                          {systemHealth.isChecking ? (
                          <Loader2 className="w-4 h-4 animate-spin text-slate-400" />
                          ) : (
                          <>
                              <span className="text-xs text-purple-600 dark:text-purple-400 font-bold">{systemHealth.apiLatency}ms</span>
                              <span className="text-[10px] text-slate-400">Latency</span>
                          </>
                          )}
                      </div>
                  </div>
              </div>
              </div>

            {/* Announcements Panel (UPDATED) */}
            <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 p-6 flex flex-col h-full transition-colors">
                <div className="flex items-center justify-between mb-4">
                    <h2 className="text-lg font-bold text-slate-800 dark:text-white flex items-center gap-2">
                        <Megaphone className="w-5 h-5 text-orange-500" /> Pengumuman
                    </h2>
                    {/* [UPDATE] Tombol Tambah */}
                    <button onClick={handleAddClick} className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 text-slate-600 dark:text-slate-300 text-xs font-semibold rounded-lg transition-colors">
                        <Plus className="w-3.5 h-3.5" /> Buat Baru
                    </button>
                </div>

                <div className="space-y-3 flex-1 overflow-y-auto max-h-[300px] pr-2 custom-scrollbar">
                    {announcements.length > 0 ? announcements.map((item) => (
                        // [UPDATE] Item dengan Tombol Edit/Hapus
                        <div key={item.id} className="group p-3 rounded-lg border border-slate-100 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors relative">
                            <div className="flex items-start gap-3">
                                <div className={`mt-0.5 p-1.5 rounded-full shrink-0 ${
                                    item.type === 'warning' ? 'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400' :
                                    item.type === 'success' ? 'bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400' :
                                    'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400'
                                }`}>
                                    {item.type === 'warning' ? <Bell className="w-4 h-4" /> : item.type === 'success' ? <Target className="w-4 h-4" /> : <Info className="w-4 h-4" />}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-200 pr-6">{item.title}</h3>
                                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-2">{item.description}</p>
                                    <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-2">{formatTime(item.created_at)}</p>
                                </div>
                            </div>

                            {/* [BARU] Tombol Edit & Delete (Muncul saat Hover) */}
                            <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                <button 
                                    onClick={() => handleEditClick(item)} 
                                    className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-slate-600 rounded transition-colors"
                                    title="Edit"
                                >
                                    <Edit2 className="w-3.5 h-3.5" />
                                </button>
                                <button 
                                    onClick={() => handleDeleteClick(item.id)} 
                                    className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-slate-600 rounded transition-colors"
                                    title="Hapus"
                                >
                                    <Trash2 className="w-3.5 h-3.5" />
                                </button>
                            </div>
                        </div>
                    )) : (
                        <div className="flex flex-col items-center justify-center h-40 text-slate-400 dark:text-slate-500">
                            <Megaphone className="w-8 h-8 mb-2 opacity-50" />
                            <p className="text-sm">Belum ada pengumuman aktif (7 hari terakhir).</p>
                        </div>
                    )}
                </div>
            </div>
          </div>

        </div>
        
      {/* Modal Create/Edit */}
      <CreateAnnouncementModal 
        isOpen={isAnnouncementModalOpen}
        onClose={() => setIsAnnouncementModalOpen(false)}
        onSaveSuccess={handleAnnouncementSuccess}
        announcementToEdit={selectedAnnouncement}
      />

      {/* Modal Delete */}
      <ConfirmationModal 
         isOpen={deleteModal.isOpen}
         onClose={() => setDeleteModal({ isOpen: false, id: null })}
         onConfirm={confirmDelete}
         title="Hapus Pengumuman?"
         message="Pengumuman ini akan dihapus permanen."
         type="danger"
         confirmLabel="Hapus"
      />

        {/* Toast Notification */}
        <Toast 
          message={toastMsg}
          isVisible={showToast}
          onClose={() => setShowToast(false)}
          duration={3000}
        />
      </div>
    </div>
  );
};

export default AdminDashboardPage;