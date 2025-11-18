import React, { useState } from 'react';
import { Phone, FileText, TrendingUp, Users, Clock, Target, X, Eye, User, Briefcase, MapPin, Heart, Calendar} from 'lucide-react';
import { mockNasabah } from '../data/mockData';
import DetailModal from '../components/modal/DetailModal';
import ActionModal from '../components/modal/ActionModal';
import NasabahList from '../components/NasabahList';

const DashboardPage = () => {
  const [selectedNasabah, setSelectedNasabah] = useState(null);
  const [isActionModalOpen, setIsActionModalOpen] = useState(false);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);

  // Filter 5 nasabah terakhir yang sudah dihubungi (contacted) berdasarkan tanggal riwayat kontak
  const contactedNasabah = mockNasabah
    .filter(n => n.statusKontak === 'contacted' && n.riwayatKontak.length > 0)
    .sort((a, b) => {
      // Sort berdasarkan tanggal riwayat kontak terakhir (terbaru dulu)
      const dateA = new Date(a.riwayatKontak[a.riwayatKontak.length - 1].tanggal);
      const dateB = new Date(b.riwayatKontak[b.riwayatKontak.length - 1].tanggal);
      return dateB.getTime() - dateA.getTime();
    })
    .slice(0, 5);

  const totalLeads = mockNasabah.length;
  const contacted = mockNasabah.filter(n => n.statusKontak === 'contacted').length;
  const followUp = mockNasabah.filter(n => n.statusKontak === 'follow-up').length;
  const conversionRate = ((contacted / totalLeads) * 100).toFixed(1);
  const highPriority = mockNasabah.filter(n => n.prioritas === 'high').length;

  const kpis = [
    { label: 'Total Leads', value: totalLeads, icon: Users, color: 'from-blue-500 to-blue-600' },
    { label: 'Sudah Dihubungi', value: contacted, icon: Phone, color: 'from-emerald-500 to-emerald-600' },
    { label: 'Follow Up Pending', value: followUp, icon: Clock, color: 'from-amber-500 to-amber-600' },
    { label: 'Conversion Rate', value: `${conversionRate}%`, icon: TrendingUp, color: 'from-purple-500 to-purple-600' },
    { label: 'Prioritas Tinggi', value: highPriority, icon: Target, color: 'from-rose-500 to-rose-600' }
  ];

  const getPriorityBadge = (priority) => {
    switch (priority) {
      case 'high':
        return { label: 'High', class: 'bg-rose-100 text-rose-700 border-rose-200' };
      case 'medium':
        return { label: 'Medium', class: 'bg-amber-100 text-amber-700 border-amber-200' };
      case 'low':
        return { label: 'Low', class: 'bg-emerald-100 text-emerald-700 border-emerald-200' };
      default:
        return { label: priority, class: 'bg-slate-100 text-slate-700 border-slate-200' };
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'contacted':
        return { label: 'Contacted', class: 'bg-emerald-100 text-emerald-700 border-emerald-200' };
      case 'follow-up':
        return { label: 'Follow Up', class: 'bg-amber-100 text-amber-700 border-amber-200' };
      case 'not-contacted':
        return { label: 'Not Contacted', class: 'bg-slate-100 text-slate-700 border-slate-200' };
      default:
        return { label: status, class: 'bg-slate-100 text-slate-700 border-slate-200' };
    }
  };

  const handleWhatsApp = () => {
    if (!nasabah?.telepon) return;

    let formattedNumber = nasabah.telepon.toString().replace(/\D/g, '');

    if (formattedNumber.startsWith('0')) {
      formattedNumber = '62' + formattedNumber.slice(1);
    } else if (formattedNumber.startsWith('8')) {
      formattedNumber = '62' + formattedNumber;
    }

    const message = `Halo Bapak/Ibu ${nasabah.nama}, perkenalkan saya dari Tim Sales. Apakah ada waktu sebentar untuk berdiskusi mengenai penawaran kami?`;

    console.log("Nomor Asli:", nasabah.telepon);
    console.log("Nomor Formatted:", formattedNumber);

    const url = `https://wa.me/${formattedNumber}?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank');
  };

  return (
    <div className="min-h-screen bg-linear-to-br from-slate-50 to-slate-100">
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
                {/* Konten Utama */}
                <div className="relative z-10">
                  <p className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-bold text-white mb-1">{kpi.value}</p>
                  <p className="text-[10px] sm:text-xs md:text-sm text-white/90 font-medium leading-tight">{kpi.label}</p>

                  {/* Icon Kecil dengan Badge */}
                  <div className="flex items-center gap-1 mt-2 sm:mt-3 md:mt-4">
                    <div className="bg-white/20 backdrop-blur-sm rounded-full p-1">
                      <Icon className="w-3 h-3 sm:w-3.5 sm:h-3.5 md:w-4 md:h-4 text-white" />
                    </div>
                    <span className="text-[9px] sm:text-[10px] md:text-xs text-white/80">Active</span>
                  </div>
                </div>

                {/* Icon Samar di Kanan Bawah */}
                <div className="absolute -right-3 sm:-right-4 md:-right-6 -bottom-3 sm:-bottom-4 md:-bottom-6 opacity-10">
                  <Icon className="w-16 h-16 sm:w-20 sm:h-20 md:w-28 md:h-28 lg:w-32 lg:h-32 text-white" />
                </div>
              </div>
            );
          })}
        </div>

        {/* Leads yang Sudah Dihubungi */}
        <div className="bg-white rounded-xl shadow-lg border border-slate-200 overflow-hidden">
          <div className="p-3 sm:p-6 border-b border-slate-200 bg-white">
            <h2 className="text-base sm:text-lg md:text-xl font-bold text-slate-800 text-center sm:text-left">Leads yang Sudah Dihubungi</h2>
            <p className="text-xs sm:text-sm text-slate-600 mt-1 text-center sm:text-left">5 leads terakhir yang telah dikontak</p>
          </div>

            <NasabahList 
              data={contactedNasabah}
              variant="dashboard" // Mengaktifkan mode tampilan dashboard
              onViewDetail={(nasabah) => {
                 setSelectedNasabah(nasabah);
                 setIsDetailModalOpen(true);
              }}
              onAction={(nasabah) => {
                 setSelectedNasabah(nasabah);
                 setIsActionModalOpen(true);
              }}
           />

          {contactedNasabah.length === 0 && (
            <div className="text-center py-12 text-slate-500">
              <Users className="w-12 h-12 mx-auto mb-3 text-slate-300" />
              <p>Belum ada leads yang dihubungi</p>
            </div>
          )}
        </div>

        {/* Modals */}
        <DetailModal
          isOpen={isDetailModalOpen}
          onClose={() => {
            setIsDetailModalOpen(false);
            setSelectedNasabah(null);
          }}
          nasabah={selectedNasabah}
        />

        <ActionModal
          isOpen={isActionModalOpen}
          onClose={() => {
            setIsActionModalOpen(false);
            setSelectedNasabah(null);
          }}
          nasabah={selectedNasabah}
        />
      </div>
    </div>
  );
};

export default DashboardPage;