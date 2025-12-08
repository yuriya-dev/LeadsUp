import React, { useState, useEffect, useMemo } from 'react';
import { TrendingUp, Users, Target, Briefcase, Loader2 } from 'lucide-react';
import { Helmet } from 'react-helmet-async';
import leadService from '../../services/leadService';
import KPICard from '../../components/analytics/KPICard';
import { MonthlyDepositsChart, ConversionRateChart, ProfessionChart, RejectionChart } from '../../components/analytics/AnalyticsCharts';

const AnalyticsPage = () => {
  const [leadsData, setLeadsData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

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

  const analytics = useMemo(() => {
    const currentYear = new Date().getFullYear();
    const currentMonthIdx = new Date().getMonth();
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
    
    // Struktur data bulanan
    const monthlyStats = months.map(m => ({ 
        month: m, 
        amount: 0, 
        contacted: 0, 
        interested: 0, 
        total: 0 
    }));
    
    const professionStats = {};
    const interestStats = { 'Tertarik': 0, 'Tidak Tertarik': 0, 'Belum Ada Respon': 0 };

    let newLeadsThisMonth = 0;
    let newLeadsLastMonth = 0;

    leadsData.forEach(lead => {
      const date = new Date(lead.created_at);
      const monthIdx = date.getMonth();
      const year = date.getFullYear();
      
      const status = (lead.status_kontak || '').toLowerCase();
      const interest = (lead.ketertarikan || '').toLowerCase();
      
      const isContacted = status === 'contacted' || status === 'follow-up';
      const isInterested = interest === 'tertarik';

      if (year === currentYear) {
        monthlyStats[monthIdx].amount += 1; 
        monthlyStats[monthIdx].total += 1;
        
        // Hitung yang sudah dihubungi & tertarik per bulan
        if (isContacted) monthlyStats[monthIdx].contacted += 1;
        if (isInterested) monthlyStats[monthIdx].interested += 1;

        if (monthIdx === currentMonthIdx) newLeadsThisMonth++;
        if (monthIdx === currentMonthIdx - 1) newLeadsLastMonth++;
      }

      const job = lead.pekerjaan || 'Lainnya';
      professionStats[job] = (professionStats[job] || 0) + 1;

      if (isInterested) interestStats['Tertarik']++;
      else if (interest === 'tidak-tertarik') interestStats['Tidak Tertarik']++;
      else interestStats['Belum Ada Respon']++;
    });

    // Conversion Rate = (Tertarik / Dihubungi) * 100
    const conversionChartData = monthlyStats.map(item => ({
      month: item.month,
      rate: item.contacted > 0 
        ? parseFloat(((item.interested / item.contacted) * 100).toFixed(1)) 
        : 0
    }));

    const professionChartData = Object.entries(professionStats)
      .map(([name, count]) => ({ profession: name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    const pieChartData = [
      { name: 'Tertarik', value: interestStats['Tertarik'], color: '#10B981' }, 
      { name: 'Tidak Tertarik', value: interestStats['Tidak Tertarik'], color: '#EF4444' }, 
      { name: 'Belum Respon', value: interestStats['Belum Ada Respon'], color: '#9CA3AF' } 
    ].filter(item => item.value > 0);

    let growthRate = 0;
    if (newLeadsLastMonth > 0) {
      growthRate = ((newLeadsThisMonth - newLeadsLastMonth) / newLeadsLastMonth) * 100;
    } else if (newLeadsThisMonth > 0) {
      growthRate = 100; 
    }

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
      // Background dark mode untuk loading screen
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-900">
        <Loader2 className="w-10 h-10 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800 transition-colors duration-300">
      <Helmet>
        <title>Analytics | Bank Portal</title>
      </Helmet>

      <div className="responsive-container p-3 sm:p-6 max-w-7xl mx-auto">
        
        <div className="mb-4 sm:mb-8 pb-3 sm:pb-4 border-b border-slate-200 dark:border-slate-700">
          <h1 className="text-xl sm:text-2xl md:text-3xl font-bold mb-2 text-center sm:text-left text-[#184b86] dark:text-white transition-colors">
            Analytics Dashboard
          </h1>
        </div>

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

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
          <MonthlyDepositsChart data={analytics.monthlyStats} />
          <ConversionRateChart data={analytics.conversionChartData} />
          <ProfessionChart data={analytics.professionChartData} />
          
          {/* Background card dan border untuk dark mode */}
          <div className="bg-white dark:bg-slate-800 p-4 sm:p-6 rounded-xl shadow-lg border border-slate-200 dark:border-slate-700 transition-colors">
             <h2 className="text-base sm:text-lg font-bold text-slate-800 dark:text-white mb-3 sm:mb-4">Distribusi Ketertarikan</h2>
             <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mb-3 sm:mb-4">Berdasarkan status ketertarikan leads</p>
             <RejectionChart data={analytics.pieChartData} /> 
          </div>
        </div>

      </div>
    </div>
  );
};

export default AnalyticsPage;