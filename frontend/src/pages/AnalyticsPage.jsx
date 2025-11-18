import React from 'react';
import { TrendingUp, Users, Target, Briefcase } from 'lucide-react';
import { monthlyDeposits, conversionData, professionData, rejectionReasonsData, mockNasabah } from '../data/mockData';

// Import Komponen Pecahan
import KPICard from '../components/analytics/KPICard';
import { 
  MonthlyDepositsChart, 
  ConversionRateChart, 
  ProfessionChart, 
  RejectionChart 
} from '../components/analytics/AnalyticsCharts';

const AnalyticsPage = () => {
  // Logic Hitungan Data
  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();
  
  const depositedThisMonth = mockNasabah.filter(nasabah => {
    if (nasabah.statusKontak === 'contacted' && nasabah.riwayatKontak.length > 0) {
      const lastContact = nasabah.riwayatKontak[nasabah.riwayatKontak.length - 1];
      const contactDate = new Date(lastContact.tanggal);
      return contactDate.getMonth() === currentMonth && contactDate.getFullYear() === currentYear;
    }
    return false;
  }).length;

  const avgGrowth = 8.5;
  const topSegment = 'Entrepreneur';
  const totalLeads = mockNasabah.length;

  // Data KPI (Bisa dibuat array untuk mapping agar lebih rapi lagi)
  const kpiData = [
    {
      title: "Leads Baru Bulan Ini",
      value: 20,
      icon: TrendingUp,
      colorClass: "from-blue-500 to-blue-600"
    },
    {
      title: "Growth Per Bulan",
      value: `+${avgGrowth}%`,
      icon: Target,
      colorClass: "from-emerald-500 to-emerald-600"
    },
    {
      title: "Segmen Terbaik",
      value: topSegment,
      icon: Briefcase,
      colorClass: "from-purple-500 to-purple-600"
    },
    {
      title: "Total Leads Aktif",
      value: totalLeads,
      icon: Users,
      colorClass: "from-amber-500 to-amber-600"
    }
  ];

  return (
    <div className="min-h-screen bg-linear-to-br from-slate-50 to-slate-100">
      <div className="responsive-container p-3 sm:p-6 max-w-7xl mx-auto">
        
        {/* Header */}
        <div className="mb-4 sm:mb-8 pb-3 sm:pb-4 border-b border-slate-200">
          <h1 className="text-xl sm:text-2xl md:text-3xl font-bold mb-2 text-center sm:text-left" style={{ color: '#184b86' }}>
            Analytics
          </h1>
        </div>

        {/* KPI Cards Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3 md:gap-4 mb-4 sm:mb-8">
          {kpiData.map((kpi, index) => (
            <KPICard 
              key={index}
              title={kpi.title}
              value={kpi.value}
              icon={kpi.icon}
              colorClass={kpi.colorClass}
            />
          ))}
        </div>

        {/* Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
          <MonthlyDepositsChart data={monthlyDeposits} />
          <ConversionRateChart data={conversionData} />
          <ProfessionChart data={professionData} />
          <RejectionChart data={rejectionReasonsData} />
        </div>

      </div>
    </div>
  );
};

export default AnalyticsPage;