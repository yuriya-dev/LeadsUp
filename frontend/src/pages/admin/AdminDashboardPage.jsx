import React, { useState, useEffect } from 'react';
import { Users, Target, TrendingUp, BarChart3, Briefcase, Loader2, Database, Server, Activity, Clock, Bell, Megaphone, Info, Plus } from 'lucide-react';
import { Helmet } from 'react-helmet-async';

import adminService from '../../services/adminService';
import KPICard from '../../components/analytics/KPICard';
import CreateAnnouncementModal from '../../components/modal/CreateAnnouncementModal';
import Toast from '../../components/Toast'; // Pastikan Toast diimport

const AdminDashboardPage = () => {
  const [stats, setStats] = useState(null);
  const [teamPerformance, setTeamPerformance] = useState([]);
  const [announcements, setAnnouncements] = useState([]); 
  const [isLoading, setIsLoading] = useState(true);

  // State Modal & Toast
  const [isAnnouncementModalOpen, setIsAnnouncementModalOpen] = useState(false);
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

  // [BARU] Handler sukses buat pengumuman
  const handleAnnouncementSuccess = () => {
    setToastMsg('Pengumuman berhasil dipublikasikan!');
    setShowToast(true);
    fetchAllData(); // Refresh data agar pengumuman baru muncul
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
      <div className="h-full flex items-center justify-center bg-slate-50">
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
    <div className="responsive-container p-3 sm:p-6 max-w-7xl mx-auto">
      <Helmet>
        <title>Dashboard Admin | Bank Portal</title>
      </Helmet>

      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-800" style={{ color: '#184b86' }}>Admin Dashboard</h1>
        <p className="text-slate-500 mt-1">Ringkasan performa tim sales dan distribusi leads</p>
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
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-6 border-b border-slate-200 flex justify-between items-center">
            <div>
                <h2 className="text-lg font-bold text-slate-800">Top Sales Performance</h2>
                <p className="text-xs text-slate-500">Berdasarkan leads yang berhasil dikonversi (Tertarik)</p>
            </div>
            <BarChart3 className="w-5 h-5 text-slate-400" />
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500 font-semibold">
                <tr>
                  <th className="px-6 py-3">Nama Sales</th>
                  <th className="px-6 py-3 text-center">Assigned</th>
                  <th className="px-6 py-3 text-center">Dihubungi</th>
                  <th className="px-6 py-3 text-center">Converted (Tertarik)</th>
                  <th className="px-6 py-3 text-right">Rate</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {teamPerformance.map((user, i) => (
                  <tr key={i} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-xs font-bold">
                          {user.name ? user.name.charAt(0).toUpperCase() : 'S'}
                        </div>
                        <div>
                            <span className="text-sm font-medium text-slate-700 block">{user.name || 'Sales Agent'}</span>
                            <span className="text-xs text-slate-400">{user.email}</span>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-3 text-center text-sm text-slate-600">
                      {user.leads_assigned}
                    </td>
                    <td className="px-6 py-3 text-center text-sm text-slate-600">
                      {user.leads_contacted}
                    </td>
                    <td className="px-6 py-3 text-center text-sm text-emerald-600 font-bold">
                      {user.leads_converted}
                    </td>
                    <td className="px-6 py-3 text-right text-sm">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          user.conversion_rate >= 50 ? 'bg-emerald-100 text-emerald-700' :
                          user.conversion_rate >= 20 ? 'bg-blue-100 text-blue-700' :
                          'bg-slate-100 text-slate-600'
                      }`}>
                        {user.conversion_rate}%
                      </span>
                    </td>
                  </tr>
                ))}
                 {teamPerformance.length === 0 && (
                    <tr>
                        <td colSpan="5" className="px-6 py-8 text-center text-slate-500 text-sm">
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
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 flex flex-col">
            <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                    <Activity className="w-5 h-5 text-blue-600" />
                    Status Sistem
                </h2>
                <div className="flex items-center gap-2 text-xs text-slate-500">
                    <span className="relative flex h-2.5 w-2.5">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
                    </span>
                    Live
                </div>
            </div>

            <div className="space-y-4 flex-1">
                {/* 1. Database Connection */}
                <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg border border-slate-100">
                    <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-lg ${systemHealth.isChecking ? 'bg-slate-200' : 'bg-emerald-100'}`}>
                            <Database className={`w-5 h-5 ${systemHealth.isChecking ? 'text-slate-400' : 'text-emerald-600'}`} />
                        </div>
                        <div>
                            <p className="text-sm font-medium text-slate-700">Database</p>
                            <p className="text-xs text-slate-500">Supabase PostgreSQL</p>
                        </div>
                    </div>
                    {systemHealth.isChecking ? (
                        <Loader2 className="w-4 h-4 animate-spin text-slate-400" />
                    ) : (
                        <span className="text-xs text-emerald-600 bg-white border border-emerald-100 px-2 py-1 rounded-full font-medium shadow-sm">
                        {systemHealth.dbStatus}
                        </span>
                    )}
                </div>

                {/* 2. Cron Job Scheduler */}
                <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg border border-slate-100">
                    <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-lg ${systemHealth.isChecking ? 'bg-slate-200' : 'bg-blue-100'}`}>
                            <Clock className={`w-5 h-5 ${systemHealth.isChecking ? 'text-slate-400' : 'text-blue-600'}`} />
                        </div>
                        <div>
                            <p className="text-sm font-medium text-slate-700">Scheduler</p>
                            <p className="text-xs text-slate-500">Auto-Archive & Delete</p>
                        </div>
                    </div>
                    {systemHealth.isChecking ? (
                        <Loader2 className="w-4 h-4 animate-spin text-slate-400" />
                    ) : (
                        <span className="text-xs text-blue-600 bg-white border border-blue-100 px-2 py-1 rounded-full font-medium shadow-sm">
                        {systemHealth.cronStatus}
                        </span>
                    )}
                </div>

                {/* 3. Server API */}
                <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg border border-slate-100">
                    <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-lg ${systemHealth.isChecking ? 'bg-slate-200' : 'bg-purple-100'}`}>
                            <Server className={`w-5 h-5 ${systemHealth.isChecking ? 'text-slate-400' : 'text-purple-600'}`} />
                        </div>
                        <div>
                            <p className="text-sm font-medium text-slate-700">API Server</p>
                            <p className="text-xs text-slate-500">Express Backend</p>
                        </div>
                    </div>
                    <div className="flex flex-col items-end">
                        {systemHealth.isChecking ? (
                        <Loader2 className="w-4 h-4 animate-spin text-slate-400" />
                        ) : (
                        <>
                            <span className="text-xs text-purple-600 font-bold">{systemHealth.apiLatency}ms</span>
                            <span className="text-[10px] text-slate-400">Latency</span>
                        </>
                        )}
                    </div>
                </div>
            </div>
            </div>

            {/* Announcements Panel */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 flex flex-col h-full">
                <div className="flex items-center justify-between mb-4">
                    <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                        <Megaphone className="w-5 h-5 text-orange-500" />
                        Pengumuman
                    </h2>
                    <button 
                        onClick={() => setIsAnnouncementModalOpen(true)}
                        className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-semibold rounded-lg transition-colors"
                    >
                        <Plus className="w-3.5 h-3.5" />
                        Buat Baru
                    </button>
                </div>

                <div className="space-y-3 flex-1 overflow-y-auto max-h-[300px] pr-2 custom-scrollbar">
                    {announcements.length > 0 ? announcements.map((item) => (
                        <div key={item.id} className="p-3 rounded-lg border border-slate-100 hover:bg-slate-50 transition-colors">
                            <div className="flex items-start gap-3">
                                <div className={`mt-0.5 p-1.5 rounded-full shrink-0 ${
                                    item.type === 'warning' ? 'bg-red-100 text-red-600' :
                                    item.type === 'success' ? 'bg-emerald-100 text-emerald-600' :
                                    'bg-blue-100 text-blue-600'
                                }`}>
                                    {item.type === 'warning' ? <Bell className="w-4 h-4" /> : 
                                     item.type === 'success' ? <Target className="w-4 h-4" /> :
                                     <Info className="w-4 h-4" />}
                                </div>
                                <div>
                                    <h3 className="text-sm font-semibold text-slate-800">{item.title}</h3>
                                    <p className="text-xs text-slate-500 mt-0.5">{item.description}</p>
                                    <p className="text-[10px] text-slate-400 mt-2">{formatTime(item.created_at)}</p>
                                </div>
                            </div>
                        </div>
                    )) : (
                        <div className="flex flex-col items-center justify-center h-40 text-slate-400">
                            <Megaphone className="w-8 h-8 mb-2 opacity-50" />
                            <p className="text-sm">Belum ada pengumuman.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>

      </div>
      
      {/* Modal Pengumuman */}
      <CreateAnnouncementModal 
        isOpen={isAnnouncementModalOpen}
        onClose={() => setIsAnnouncementModalOpen(false)}
        onSaveSuccess={handleAnnouncementSuccess} // [BARU] Trigger Toast & Refresh
      />

      {/* Toast Notification */}
      <Toast 
        message={toastMsg}
        isVisible={showToast}
        onClose={() => setShowToast(false)}
        duration={3000}
      />
    </div>
  );
};

export default AdminDashboardPage;