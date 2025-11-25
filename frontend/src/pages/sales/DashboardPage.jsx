import React, { useState, useEffect } from 'react';
import { Phone, TrendingUp, Users, Clock, Target, Loader2, Megaphone, Bell, Info } from 'lucide-react';
import { Helmet } from 'react-helmet-async';

import leadService from '../../services/leadService';
import NasabahList from '../../components/NasabahList';
import DetailModal from '../../components/modal/DetailModal';
import ActionModal from '../../components/modal/ActionModal';

const DashboardPage = () => {
  const [leadsData, setLeadsData] = useState([]);
  const [announcements, setAnnouncements] = useState([]); // [BARU] State Pengumuman
  const [isLoading, setIsLoading] = useState(true);
  const [selectedNasabah, setSelectedNasabah] = useState(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isActionModalOpen, setIsActionModalOpen] = useState(false);

  const fetchAllData = async () => {
    try {
      const [leads, announ] = await Promise.all([
          leadService.getAllLeads(),
          leadService.getAnnouncements() // [BARU] Fetch Pengumuman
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
    { label: 'Total Leads', value: totalLeads, icon: Users, color: 'from-blue-500 to-blue-600' },
    { label: 'Sudah Dihubungi', value: contacted, icon: Phone, color: 'from-emerald-500 to-emerald-600' },
    { label: 'Follow Up Pending', value: followUp, icon: Clock, color: 'from-amber-500 to-amber-600' },
    { label: 'Conversion Rate', value: `${conversionRate}%`, icon: TrendingUp, color: 'from-purple-500 to-purple-600' },
    { label: 'Prioritas Tinggi', value: highPriority, icon: Target, color: 'from-rose-500 to-rose-600' }
  ];

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-liner-to-br from-slate-50 to-slate-100">
      <Helmet>
        <title>Dashboard | Bank Portal</title>
      </Helmet>

      <div className="responsive-container p-3 sm:p-6 max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-4 sm:mb-8 pb-3 sm:pb-4 border-b border-slate-200">
          <h1 className="text-xl sm:text-2xl md:text-3xl font-bold mb-2 text-center sm:text-left" style={{ color: '#184b86' }}>Dashboard</h1>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-2 sm:gap-3 md:gap-4 mb-4 sm:mb-8">
          {kpis.map((kpi, index) => {
            const Icon = kpi.icon;
            return (
              <div 
                key={index} 
                className={`kpi-card relative overflow-hidden bg-linear-to-br ${kpi.color} rounded-lg sm:rounded-xl md:rounded-2xl shadow-lg p-3 sm:p-4 md:p-6 hover:shadow-xl transition-all hover:scale-105`}
              >
                <div className="relative z-10">
                  <p className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-bold text-white mb-1">{kpi.value}</p>
                  <p className="text-[10px] sm:text-xs md:text-sm text-white/90 font-medium leading-tight">{kpi.label}</p>
                  
                  <div className="flex items-center gap-1 mt-2 sm:mt-3 md:mt-4">
                    <div className="bg-white/20 backdrop-blur-sm rounded-full p-1">
                      <Icon className="w-3 h-3 sm:w-3.5 sm:h-3.5 md:w-4 md:h-4 text-white" />
                    </div>
                    <span className="text-[9px] sm:text-[10px] md:text-xs text-white/80">Active</span>
                  </div>
                </div>
                
                <div className="absolute -right-3 sm:-right-4 md:-right-6 -bottom-3 sm:-bottom-4 md:-bottom-6 opacity-10">
                  <Icon className="w-16 h-16 sm:w-20 sm:h-20 md:w-28 md:h-28 lg:w-32 lg:h-32 text-white" />
                </div>
              </div>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Kolom Kiri: Tabel Leads */}
            <div className="lg:col-span-2 bg-white rounded-xl shadow-lg border border-slate-200 overflow-hidden flex flex-col">
                <div className="p-4 sm:p-6 border-b border-slate-200 bg-white">
                    <h2 className="text-base sm:text-lg md:text-xl font-bold text-slate-800 text-center sm:text-left">Leads yang Sudah Dihubungi</h2>
                    <p className="text-xs sm:text-sm text-slate-600 mt-1 text-center sm:text-left">5 leads terakhir yang telah dikontak</p>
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
            <div className="lg:col-span-1 bg-white rounded-xl shadow-lg border border-slate-200 p-6 flex flex-col h-full max-h-[500px]">
                <div className="flex items-center justify-between mb-4 shrink-0">
                    <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                        <Megaphone className="w-5 h-5 text-orange-500" />
                        Papan Pengumuman
                    </h2>
                </div>

                <div className="space-y-3 flex-1 overflow-y-auto custom-scrollbar pr-2">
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