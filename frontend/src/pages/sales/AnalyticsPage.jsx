import React, { useState, useEffect, useMemo } from 'react';
import { TrendingUp, Users, Target, Briefcase, Loader2, Download, Calendar } from 'lucide-react';
import { Helmet } from 'react-helmet-async';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

import leadService from '../../services/leadService';
import KPICard from '../../components/analytics/KPICard';
import { MonthlyDepositsChart, ConversionRateChart, ProfessionChart, RejectionChart } from '../../components/analytics/AnalyticsCharts';

const AnalyticsPage = () => {
  const [leadsData, setLeadsData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // State Filter Waktu
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth()); // 0 = Jan

  const monthNames = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  const years = Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - i); 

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
    const monthlyStats = monthNames.map(m => ({ 
        month: m.substring(0, 3), 
        amount: 0, 
        contacted: 0, 
        interested: 0, 
        total: 0 
    }));
    
    const currentMonthStats = {
        total: 0,
        contacted: 0,
        interested: 0,
        not_interested: 0,
        followUp: 0,
        notContacted: 0,
        professionStats: {} // Profesi bulan ini (yg dikontak)
    };

    // Variabel untuk Top 5 Profesi Tahunan (Yang sudah dikontak)
    const yearlyProfessionStats = {};

    let prevMonthInterested = 0; // Changed: track interested from previous month

    leadsData.forEach(lead => {
      const date = new Date(lead.created_at);
      const leadMonth = date.getMonth();
      const leadYear = date.getFullYear();
      
      const status = (lead.status_kontak || '').toLowerCase();
      const interest = (lead.ketertarikan || '').toLowerCase();
      
      // Definisi Status
      const isContacted = status === 'contacted' || status === 'follow-up';
      const isInterested = interest === 'tertarik';

      // 1. Agregasi Data Tahunan (Grafik)
      if (leadYear === parseInt(selectedYear)) {
        monthlyStats[leadMonth].amount += 1; // Total Leads Masuk (Created At)
        monthlyStats[leadMonth].total += 1;
        
        if (isContacted) monthlyStats[leadMonth].contacted += 1;
        if (isInterested) monthlyStats[leadMonth].interested += 1;

        // [UPDATE LOGIC] Hitung Profesi HANYA jika status = Contacted/Follow-up
        if (isContacted) {
            const job = lead.pekerjaan || 'Lainnya';
            yearlyProfessionStats[job] = (yearlyProfessionStats[job] || 0) + 1;
        }
      }

      // 2. Agregasi Data Bulan Terpilih (KPI)
      if (leadYear === parseInt(selectedYear) && leadMonth === parseInt(selectedMonth)) {
          currentMonthStats.total++; // Leads Masuk bulan ini
          
          if (isContacted) {
              currentMonthStats.contacted++;
              // Breakdown Profesi Bulan Ini (Hanya yg dikontak)
              const job = lead.pekerjaan || 'Lainnya';
              currentMonthStats.professionStats[job] = (currentMonthStats.professionStats[job] || 0) + 1;
          }
          
          if (isInterested) currentMonthStats.interested++;
          else if (interest === 'tidak-tertarik') currentMonthStats.not_interested++;
          
          // Track status for pie chart (mutually exclusive categories for business clarity)
          // Priority order: interested > follow-up > not-contacted
          // This ensures each lead appears in exactly one category
          if (isInterested) {
              // Interested leads (regardless of contact status) - already counted
          } else if (status === 'follow-up') {
              // Needs follow-up but not interested yet
              currentMonthStats.followUp++;
          } else {
              // Not contacted yet (includes 'not-contacted', 'contacted' without interest, and null)
              currentMonthStats.notContacted++;
          }
      }

      // 3. Data Bulan Sebelumnya (Untuk Growth Nasabah Aktif/Tertarik)
      const prevDate = new Date(selectedYear, selectedMonth - 1);
      if (leadYear === prevDate.getFullYear() && leadMonth === prevDate.getMonth()) {
          if (isInterested) prevMonthInterested++; // Changed: count interested only
      }
    });

    // --- Format Data untuk Grafik ---

    // Conversion Rate: (Tertarik / Dihubungi) * 100
    const conversionChartData = monthlyStats.map(item => ({
      month: item.month,
      rate: item.contacted > 0 
        ? parseFloat(((item.interested / item.contacted) * 100).toFixed(1)) 
        : 0
    }));

    // [UPDATE] Profession Chart: Menggunakan data yearlyProfessionStats yg sudah difilter 'isContacted'
    const professionChartData = Object.entries(yearlyProfessionStats)
      .map(([name, count]) => ({ profession: name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    // KPI Bulan Terpilih
    const conversionRateKPI = currentMonthStats.contacted > 0 
        ? ((currentMonthStats.interested / currentMonthStats.contacted) * 100).toFixed(1) 
        : '0.0';

    // Changed: Calculate growth based on interested customers
    let growthRate = 0;
    if (prevMonthInterested > 0) {
        growthRate = ((currentMonthStats.interested - prevMonthInterested) / prevMonthInterested) * 100;
    } else if (currentMonthStats.interested > 0) {
        growthRate = 100; // 100% growth if previous month had 0 interested
    }

    // Top Segment (Bulan Ini)
    const sortedMonthlyProfessions = Object.entries(currentMonthStats.professionStats)
      .sort((a, b) => b[1] - a[1]);
    const topSegmentName = sortedMonthlyProfessions.length > 0 ? sortedMonthlyProfessions[0][0] : '-';

    // Changed: Update pie chart to show tertarik, follow-up (perlu follow up), and not-contacted
    const pieChartData = [
      { name: 'Tertarik', value: currentMonthStats.interested, color: '#10B981' }, 
      { name: 'Perlu Follow Up', value: currentMonthStats.followUp, color: '#F59E0B' }, 
      { name: 'Belum Dihubungi', value: currentMonthStats.notContacted, color: '#9CA3AF' } 
    ].filter(item => item.value > 0);

    return {
      monthlyStats,
      conversionChartData,
      professionChartData,
      pieChartData,
      kpi: {
          interestedLeads: currentMonthStats.interested, // Changed: Show interested leads count
          growthRate: growthRate.toFixed(1),
          topSegment: topSegmentName,
          conversionRate: conversionRateKPI,
          totalActive: leadsData.filter(l => !l.is_archived).length 
      },
      rawMonthStats: currentMonthStats
    };
  }, [leadsData, selectedYear, selectedMonth]);

  const kpiData = [
    { title: `Nasabah Aktif (${monthNames[selectedMonth]})`, value: analytics.kpi.interestedLeads, icon: Users, colorClass: "from-blue-500 to-blue-600" },
    { title: "Pertumbuhan (MoM)", value: `${analytics.kpi.growthRate > 0 ? '+' : ''}${analytics.kpi.growthRate}%`, icon: Target, colorClass: analytics.kpi.growthRate >= 0 ? "from-emerald-500 to-emerald-600" : "from-rose-500 to-rose-600" },
    { title: `Conversion Rate Bulanan`, value: `${analytics.kpi.conversionRate}%`, icon: TrendingUp, colorClass: "from-purple-500 to-purple-600" },
    { title: `Total Leads Aktif (${monthNames[selectedMonth]})`, value: analytics.kpi.interestedLeads, icon: Briefcase, colorClass: "from-amber-500 to-amber-600" }
  ];

  const handleDownloadReport = () => {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();

    // Header
    doc.setFontSize(18);
    doc.setTextColor(24, 75, 134); 
    doc.text(`Laporan Analytics Bank Portal`, pageWidth / 2, 20, { align: 'center' });
    
    doc.setFontSize(11);
    doc.setTextColor(100);
    doc.text(`Periode: ${monthNames[selectedMonth]} ${selectedYear}`, pageWidth / 2, 28, { align: 'center' });
    doc.text(`Dicetak pada: ${new Date().toLocaleDateString('id-ID')}`, pageWidth / 2, 34, { align: 'center' });

    doc.setLineWidth(0.5);
    doc.setDrawColor(200);
    doc.line(14, 40, pageWidth - 14, 40);

    // Section 1: KPI Summary
    doc.setFontSize(14);
    doc.setTextColor(0);
    doc.text("1. Ringkasan Kinerja Bulanan", 14, 50);

    const kpiRows = [
        ["Nasabah Aktif/Tertarik", `${analytics.kpi.interestedLeads} Nasabah`],
        ["Leads Dihubungi", `${analytics.rawMonthStats.contacted} Nasabah`],
        ["Conversion Rate", `${analytics.kpi.conversionRate}%`],
        ["Pertumbuhan (MoM)", `${analytics.kpi.growthRate}%`],
    ];

    autoTable(doc, {
        startY: 55,
        head: [['Metrik', 'Nilai']],
        body: kpiRows,
        theme: 'striped',
        headStyles: { fillColor: [24, 75, 134] },
        styles: { fontSize: 10 }
    });

    // Section 2: Distribusi Profesi (Yang Sudah Dihubungi)
    let finalY = (doc).lastAutoTable.finalY + 15;
    doc.text("2. Distribusi Profesi (Nasabah Dihubungi - Tahun Ini)", 14, finalY);

    const professionRows = analytics.professionChartData.map(p => [p.profession, p.count]);

    if (professionRows.length === 0) {
        doc.setFontSize(10);
        doc.setTextColor(150);
        doc.text("Belum ada data nasabah yang dihubungi tahun ini.", 14, finalY + 10);
    } else {
        autoTable(doc, {
            startY: finalY + 5,
            head: [['Pekerjaan', 'Jumlah Nasabah Dihubungi']],
            body: professionRows,
            theme: 'grid',
            headStyles: { fillColor: [100, 100, 100] },
        });
    }

    doc.save(`Laporan_Analytics_${monthNames[selectedMonth]}_${selectedYear}.pdf`);
  };

  if (isLoading) {
    return (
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
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h1 className="text-xl sm:text-2xl md:text-3xl font-bold mb-2 text-slate-800 dark:text-white transition-colors">
                    Analytics Dashboard
                </h1>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                    Analisis data leads dan performa konversi
                </p>
              </div>

              {/* Filter Controls */}
              <div className="flex flex-wrap gap-2">
                  <div className="flex items-center bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg p-1">
                      <select 
                          value={selectedMonth}
                          onChange={(e) => setSelectedMonth(Number(e.target.value))}
                          className="bg-transparent text-sm text-slate-700 dark:text-slate-200 py-1.5 pl-2 pr-1 border-none focus:ring-0 cursor-pointer"
                      >
                          {monthNames.map((m, i) => (
                              <option key={i} value={i} className="dark:bg-slate-800">{m}</option>
                          ))}
                      </select>
                      <div className="w-px h-6 bg-slate-200 dark:bg-slate-700 mx-1"></div>
                      <select 
                          value={selectedYear}
                          onChange={(e) => setSelectedYear(Number(e.target.value))}
                          className="bg-transparent text-sm text-slate-700 dark:text-slate-200 py-1.5 pl-1 pr-2 border-l border-slate-200 dark:border-slate-700 focus:ring-0 cursor-pointer"
                      >
                          {years.map((y) => (
                              <option key={y} value={y} className="dark:bg-slate-800">{y}</option>
                          ))}
                      </select>
                  </div>

                  <button 
                      onClick={handleDownloadReport}
                      className="flex items-center gap-2 px-4 py-2 bg-[#184b86] hover:bg-[#0f3a6b] text-white text-sm font-medium rounded-lg transition-colors shadow-sm"
                  >
                      <Download className="w-4 h-4" />
                      <span className="hidden sm:inline">Unduh Laporan</span>
                  </button>
              </div>
          </div>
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
          {/* Chart Profesi (Hanya yang Dihubungi) */}
          <ProfessionChart data={analytics.professionChartData} />
          
          <div className="bg-white dark:bg-slate-800 p-4 sm:p-6 rounded-xl shadow-lg border border-slate-200 dark:border-slate-700 transition-colors">
             <h2 className="text-base sm:text-lg font-bold text-slate-800 dark:text-white mb-3 sm:mb-4">
                 Distribusi Ketertarikan ({monthNames[selectedMonth]})
             </h2>
             <RejectionChart data={analytics.pieChartData} /> 
          </div>
        </div>

      </div>
    </div>
  );
};

export default AnalyticsPage;