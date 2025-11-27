import React, { useState, useEffect } from 'react';
import { Phone, TrendingUp, Users, Clock, Target, Loader2, Megaphone, Bell, Info, ArrowRight } from 'lucide-react';
import { Helmet } from 'react-helmet-async';
import { useNavigate } from 'react-router-dom';

import leadService from '../../services/leadService';
import NasabahList from '../../components/NasabahList';
import DetailModal from '../../components/modal/DetailModal';
import ActionModal from '../../components/modal/ActionModal';
import KPICard from '../../components/analytics/KPICard';

const DashboardPage = () => {
  const navigate = useNavigate();
  const [leadsData, setLeadsData] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedNasabah, setSelectedNasabah] = useState(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isActionModalOpen, setIsActionModalOpen] = useState(false);

  const fetchAllData = async () => {
    try {
      const [leads, announ] = await Promise.all([
          leadService.getAllLeads(),
          leadService.getAnnouncements()
      ]);

      setLeadsData(Array.isArray(leads) ? leads : []);
      setAnnouncements(Array.isArray(announ) ? announ : []);
    } catch (error) {
      console.error("Gagal memuat data dashboard:", error);
      setLeadsData([]); 
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAllData();
  }, []);

  // --- Helper Format Waktu ---
  const formatTime = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = Math.floor((now - date) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return 'Baru saja';
    if (diffInHours < 24) return `${diffInHours} jam lalu`;
    return `${Math.floor(diffInHours / 24)} hari lalu`;
  };

  // --- Perhitungan KPI ---
  const safeLeads = Array.isArray(leadsData) ? leadsData : [];
  const activeLeads = safeLeads.filter(n => n && !n.isArchived);
  
  const totalLeads = activeLeads.length;
  const contacted = activeLeads.filter(n => (n.status_kontak || '').toLowerCase() === 'contacted').length;
  const followUp = activeLeads.filter(n => (n.status_kontak || '').toLowerCase() === 'follow-up').length;
  const conversionRate = totalLeads > 0 ? ((contacted / totalLeads) * 100).toFixed(1) : '0.0';
  const highPriority = activeLeads.filter(n => (n.prioritas || '').toLowerCase() === 'high').length;

  // --- FILTER & SORTING ---
  const contactedLeads = activeLeads.filter(n => {
    const status = (n.status_kontak || '').toLowerCase();
    return status === 'contacted' || status === 'follow-up';
  });

  contactedLeads.sort((a, b) => {
    const dateA = new Date(a.updated_at || a.created_at);
    const dateB = new Date(b.updated_at || b.created_at);
    return dateB - dateA; 
  });

  const recentContactedLeads = contactedLeads.slice(0, 5);

  const kpis = [
    { label: 'Total Leads', value: totalLeads, icon: Users, colorClass: 'from-blue-500 to-blue-600' },
    { label: 'Sudah Dihubungi', value: contacted, icon: Phone, colorClass: 'from-emerald-500 to-emerald-600' },
    { label: 'Follow Up Pending', value: followUp, icon: Clock, colorClass: 'from-amber-500 to-amber-600' },
    { label: 'Conversion Rate', value: `${conversionRate}%`, icon: TrendingUp, colorClass: 'from-purple-500 to-purple-600' },
    { label: 'Prioritas Tinggi', value: highPriority, icon: Target, colorClass: 'from-rose-500 to-rose-600' }
  ];

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-900">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800 transition-colors duration-300">
      <Helmet>
        <title>Dashboard | Bank Portal</title>
      </Helmet>

      <div className="responsive-container p-3 sm:p-6 max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-4 sm:mb-8 pb-3 sm:pb-4 border-b border-slate-200 dark:border-slate-700">
          <h1 className="text-xl sm:text-2xl md:text-3xl font-bold mb-2 text-center sm:text-left text-[#184b86] dark:text-white transition-colors">Dashboard</h1>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-2 sm:gap-3 md:gap-4 mb-4 sm:mb-8">
          {kpis.map((kpi, index) => (
            <KPICard 
              key={index}
              title={kpi.label}
              value={kpi.value}
              icon={kpi.icon}
              colorClass={kpi.colorClass}
            />
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Kolom Kiri: Tabel Leads */}
            <div className="lg:col-span-2 bg-white dark:bg-slate-800 rounded-xl shadow-lg border border-slate-200 dark:border-slate-700 overflow-hidden flex flex-col transition-colors">
                
                {/* [PERBAIKAN] Header Tabel yang Lebih Rapi & Friendly */}
                <div className="p-5 border-b border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="min-w-0">
                        <h2 className="text-lg font-bold text-slate-800 dark:text-white truncate">Riwayat Kontak Terakhir</h2>
                        <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5 truncate">5 aktivitas terbaru tim sales</p>
                    </div>
                    <button 
                      onClick={() => navigate('/nasabah')}
                      className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1 shrink-0 self-start sm:self-auto"
                    >
                      Lihat Semua <ArrowRight className="w-3 h-3" />
                    </button>
                </div>

                <div className="flex-1 overflow-hidden">
                    <NasabahList 
                        data={recentContactedLeads} 
                        onViewDetail={(nasabah) => {
                            setSelectedNasabah(nasabah);
                            setIsDetailModalOpen(true);
                        }}
                        onAction={(nasabah) => {
                            setSelectedNasabah(nasabah);
                            setIsActionModalOpen(true);
                        }}
                    />
                </div>
            </div>

            {/* Kolom Kanan: Papan Pengumuman */}
            <div className="lg:col-span-1 bg-white dark:bg-slate-800 rounded-xl shadow-lg border border-slate-200 dark:border-slate-700 p-6 flex flex-col h-full max-h-[500px] transition-colors">
                <div className="flex items-center justify-between mb-4 shrink-0">
                    <h2 className="text-lg font-bold text-slate-800 dark:text-white flex items-center gap-2">
                        <Megaphone className="w-5 h-5 text-orange-500" />
                        Papan Pengumuman
                    </h2>
                </div>

                <div className="space-y-3 flex-1 overflow-y-auto custom-scrollbar pr-2">
                    {announcements.length > 0 ? announcements.map((item) => (
                        // [UPDATE] Item Announcement Dark Mode
                        <div key={item.id} className="p-3 rounded-lg border border-slate-100 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors">
                            <div className="flex items-start gap-3">
                                <div className={`mt-0.5 p-1.5 rounded-full shrink-0 ${
                                    item.type === 'warning' ? 'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400' :
                                    item.type === 'success' ? 'bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400' :
                                    'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400'
                                }`}>
                                    {item.type === 'warning' ? <Bell className="w-4 h-4" /> : 
                                     item.type === 'success' ? <Target className="w-4 h-4" /> :
                                     <Info className="w-4 h-4" />}
                                </div>
                                <div>
                                    <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-200">{item.title}</h3>
                                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{item.description}</p>
                                    <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-2">{formatTime(item.created_at)}</p>
                                </div>
                            </div>
                        </div>
                    )) : (
                        <div className="flex flex-col items-center justify-center h-40 text-slate-400 dark:text-slate-500">
                            <Megaphone className="w-8 h-8 mb-2 opacity-50" />
                            <p className="text-sm">Belum ada pengumuman.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>

        {/* Modals */}
        <DetailModal 
          isOpen={isDetailModalOpen}
          onClose={() => {
            setIsDetailModalOpen(false);
            setSelectedNasabah(null);
          }}
          nasabah={selectedNasabah}
          onUpdateStatus={(nasabah) => {
             setIsDetailModalOpen(false); 
             setSelectedNasabah(nasabah);
             setIsActionModalOpen(true);
          }}
          onDataChange={fetchAllData}
        />
        
        <ActionModal 
          isOpen={isActionModalOpen}
          onClose={() => {
            setIsActionModalOpen(false);
            setSelectedNasabah(null);
          }}
          nasabah={selectedNasabah}
          onSaveSuccess={fetchAllData}
        />
      </div>
    </div>
  );
};

export default DashboardPage;