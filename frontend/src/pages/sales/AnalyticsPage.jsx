import React, { useState, useEffect, useMemo } from 'react';
import { TrendingUp, Users, Target, Briefcase, Loader2 } from 'lucide-react';
import { Helmet } from 'react-helmet-async';
import leadService from '../../services/leadService';

// Import Komponen Pecahan
import KPICard from '../../components/analytics/KPICard';
import { 
  MonthlyDepositsChart, 
  ConversionRateChart, 
  ProfessionChart, 
  RejectionChart 
} from '../../components/analytics/AnalyticsCharts';

const AnalyticsPage = () => {
  const [leadsData, setLeadsData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // --- FETCH DATA DARI API ---
  useEffect(() => {
    const fetchData = async () => {
      try {
        const data = await leadService.getAllLeads();
        setLeadsData(Array.isArray(data) ? data : []);
      } catch (error) {
        console.error("Gagal memuat analytics:", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  // --- PENGOLAHAN DATA (DATA PROCESSING) ---
  // Menggunakan useMemo agar tidak hitung ulang setiap render kecuali data berubah

  const analytics = useMemo(() => {
    const currentYear = new Date().getFullYear();
    const currentMonthIdx = new Date().getMonth(); // 0 = Jan, 11 = Des
    
    // Init Array Bulan
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
    
    // Struktur data untuk chart
    const monthlyStats = months.map(m => ({ month: m, amount: 0, contacted: 0, total: 0 }));
    const professionStats = {};
    const interestStats = { 'Tertarik': 0, 'Tidak Tertarik': 0, 'Belum Ada Respon': 0 };

    let newLeadsThisMonth = 0;
    let newLeadsLastMonth = 0;

    // Loop semua data sekali saja untuk performa
    leadsData.forEach(lead => {
      const date = new Date(lead.created_at);
      const monthIdx = date.getMonth();
      const year = date.getFullYear();

      // 1. Hitung Leads per Bulan (Hanya tahun ini)
      if (year === currentYear) {
        monthlyStats[monthIdx].amount += 1; // Total leads masuk
        monthlyStats[monthIdx].total += 1;
        
        // Cek status kontak untuk konversi
        const status = (lead.status_kontak || '').toLowerCase();
        if (status === 'contacted' || status === 'follow-up') {
          monthlyStats[monthIdx].contacted += 1;
        }

        // Hitung KPI: Leads Baru Bulan Ini vs Lalu
        if (monthIdx === currentMonthIdx) newLeadsThisMonth++;
        if (monthIdx === currentMonthIdx - 1) newLeadsLastMonth++;
      }

      // 2. Hitung Profesi
      const job = lead.pekerjaan || 'Lainnya';
      professionStats[job] = (professionStats[job] || 0) + 1;

      // 3. Hitung Ketertarikan (Untuk Pie Chart)
      const interest = (lead.ketertarikan || '').toLowerCase();
      if (interest === 'tertarik') interestStats['Tertarik']++;
      else if (interest === 'tidak-tertarik') interestStats['Tidak Tertarik']++;
      else interestStats['Belum Ada Respon']++;
    });

    // --- FINALISASI DATA CHART ---

    // A. Data Konversi (Rate %)
    const conversionChartData = monthlyStats.map(item => ({
      month: item.month,
      rate: item.total > 0 ? parseFloat(((item.contacted / item.total) * 100).toFixed(1)) : 0
    }));

    // B. Data Profesi (Top 5)
    const professionChartData = Object.entries(professionStats)
      .map(([name, count]) => ({ profession: name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5); // Ambil 5 terbanyak

    // C. Data Pie Chart (Interest)
    // Karena DB kita belum tentu punya "Alasan Penolakan" spesifik, kita pakai "Ketertarikan"
    const pieChartData = [
      { name: 'Tertarik', value: interestStats['Tertarik'], color: '#10B981' }, // Hijau
      { name: 'Tidak Tertarik', value: interestStats['Tidak Tertarik'], color: '#EF4444' }, // Merah
      { name: 'Belum Respon', value: interestStats['Belum Ada Respon'], color: '#9CA3AF' } // Abu
    ].filter(item => item.value > 0);

    // D. KPI Calculations
    // Growth Rate
    let growthRate = 0;
    if (newLeadsLastMonth > 0) {
      growthRate = ((newLeadsThisMonth - newLeadsLastMonth) / newLeadsLastMonth) * 100;
    } else if (newLeadsThisMonth > 0) {
      growthRate = 100; // Jika bulan lalu 0 dan sekarang ada, growth 100%
    }

    // Top Segment Name
    const topSegmentName = professionChartData.length > 0 ? professionChartData[0].profession : '-';

    return {
      monthlyStats,
      conversionChartData,
      professionChartData,
      pieChartData,
      newLeadsThisMonth,
      growthRate: growthRate.toFixed(1),
      topSegmentName,
      totalLeadsActive: leadsData.filter(l => !l.is_archived).length
    };

  }, [leadsData]);

  // Data KPI untuk Card
  const kpiData = [
    {
      title: "Leads Baru Bulan Ini",
      value: analytics.newLeadsThisMonth,
      icon: TrendingUp,
      colorClass: "from-blue-500 to-blue-600"
    },
    {
      title: "Growth (MoM)",
      value: `${analytics.growthRate > 0 ? '+' : ''}${analytics.growthRate}%`,
      icon: Target,
      colorClass: analytics.growthRate >= 0 ? "from-emerald-500 to-emerald-600" : "from-rose-500 to-rose-600"
    },
    {
      title: "Segmen Terbanyak",
      value: analytics.topSegmentName,
      icon: Briefcase,
      colorClass: "from-purple-500 to-purple-600"
    },
    {
      title: "Total Leads Aktif",
      value: analytics.totalLeadsActive,
      icon: Users,
      colorClass: "from-amber-500 to-amber-600"
    }
  ];

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Loader2 className="w-10 h-10 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-linear-to-br from-slate-50 to-slate-100">
      <Helmet>
        <title>Analytics | Bank Portal</title>
      </Helmet>

      <div className="responsive-container p-3 sm:p-6 max-w-7xl mx-auto">
        
        {/* Header */}
        <div className="mb-4 sm:mb-8 pb-3 sm:pb-4 border-b border-slate-200">
          <h1 className="text-xl sm:text-2xl md:text-3xl font-bold mb-2 text-center sm:text-left" style={{ color: '#184b86' }}>
            Analytics Dashboard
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
          {/* Grafik 1: Jumlah Leads per Bulan */}
          <MonthlyDepositsChart data={analytics.monthlyStats} />
          
          {/* Grafik 2: Rate Kontak/Konversi per Bulan */}
          <ConversionRateChart data={analytics.conversionChartData} />
          
          {/* Grafik 3: Profesi */}
          <ProfessionChart data={analytics.professionChartData} />
          
          {/* Grafik 4: Pie Chart Ketertarikan (Pengganti Alasan Penolakan) */}
          {/* Kita reuse komponen RejectionChart tapi inject data ketertarikan */}
          <div className="bg-white p-4 sm:p-6 rounded-xl shadow-lg border border-slate-200">
             <h2 className="text-base sm:text-lg font-bold text-slate-800 mb-3 sm:mb-4">Distribusi Ketertarikan</h2>
             <p className="text-xs sm:text-sm text-slate-600 mb-3 sm:mb-4">Berdasarkan status ketertarikan leads</p>
             <RejectionChart data={analytics.pieChartData} /> 
             {/* Note: RejectionChart sebenarnya hanya wrapper PieChart, jadi bisa menerima data struktur apa saja */}
          </div>
        </div>

      </div>
    </div>
  );
};

export default AnalyticsPage;