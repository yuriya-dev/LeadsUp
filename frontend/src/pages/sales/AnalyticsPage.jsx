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

  // State untuk Filter Waktu
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth()); // 0 = Jan, 11 = Des

  const monthNames = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  const years = Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - i); // 5 tahun terakhir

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

  // --- LOGIKA ANALITIK UTAMA ---
  const analytics = useMemo(() => {
    // 1. Data Tahunan (Untuk Grafik Tren)
    const monthlyStats = monthNames.map(m => ({ month: m.substring(0, 3), amount: 0, contacted: 0, interested: 0, total: 0 }));
    
    // 2. Data Bulanan (Untuk KPI & Laporan PDF)
    const currentMonthStats = {
        total: 0,
        contacted: 0,
        interested: 0,
        not_interested: 0,
        no_response: 0,
        professionStats: {}
    };

    // 3. Data Bulan Sebelumnya (Untuk Hitung Growth)
    let prevMonthTotal = 0;

    leadsData.forEach(lead => {
      const date = new Date(lead.created_at);
      const leadMonth = date.getMonth();
      const leadYear = date.getFullYear();
      
      const status = (lead.status_kontak || '').toLowerCase();
      const interest = (lead.ketertarikan || '').toLowerCase();
      const isContacted = status === 'contacted' || status === 'follow-up';
      const isInterested = interest === 'tertarik';

      // --- Agregasi Data Tahunan (Grafik) ---
      if (leadYear === parseInt(selectedYear)) {
        monthlyStats[leadMonth].amount += 1; // Total Leads Masuk
        monthlyStats[leadMonth].total += 1;
        if (isContacted) monthlyStats[leadMonth].contacted += 1;
        if (isInterested) monthlyStats[leadMonth].interested += 1;
      }

      // --- Agregasi Data Bulan Terpilih (KPI) ---
      if (leadYear === parseInt(selectedYear) && leadMonth === parseInt(selectedMonth)) {
          currentMonthStats.total++;
          if (isContacted) currentMonthStats.contacted++;
          
          if (isInterested) currentMonthStats.interested++;
          else if (interest === 'tidak-tertarik') currentMonthStats.not_interested++;
          else currentMonthStats.no_response++;

          // Breakdown Profesi (Hanya bulan terpilih)
          const job = lead.pekerjaan || 'Lainnya';
          currentMonthStats.professionStats[job] = (currentMonthStats.professionStats[job] || 0) + 1;
      }

      // --- Data Bulan Sebelumnya ---
      const prevDate = new Date(selectedYear, selectedMonth - 1); // Handle wrap year automatically
      if (leadYear === prevDate.getFullYear() && leadMonth === prevDate.getMonth()) {
          prevMonthTotal++;
      }
    });

    // Kalkulasi Grafik
    const conversionChartData = monthlyStats.map(item => ({
      month: item.month,
      rate: item.contacted > 0 
        ? parseFloat(((item.interested / item.contacted) * 100).toFixed(1)) 
        : 0
    }));

    // Kalkulasi KPI Bulan Terpilih
    const conversionRateKPI = currentMonthStats.contacted > 0 
        ? ((currentMonthStats.interested / currentMonthStats.contacted) * 100).toFixed(1) 
        : '0.0';

    let growthRate = 0;
    if (prevMonthTotal > 0) {
        growthRate = ((currentMonthStats.total - prevMonthTotal) / prevMonthTotal) * 100;
    } else if (currentMonthStats.total > 0) {
        growthRate = 100;
    }

    // Top Profesi Bulan Ini
    const sortedProfessions = Object.entries(currentMonthStats.professionStats)
      .sort((a, b) => b[1] - a[1]);
    const topSegmentName = sortedProfessions.length > 0 ? sortedProfessions[0][0] : '-';

    // Data Pie Chart (Bulan Terpilih)
    const pieChartData = [
      { name: 'Tertarik', value: currentMonthStats.interested, color: '#10B981' }, 
      { name: 'Tidak Tertarik', value: currentMonthStats.not_interested, color: '#EF4444' }, 
      { name: 'Belum Respon', value: currentMonthStats.no_response, color: '#9CA3AF' } 
    ].filter(item => item.value > 0);

    // Chart Profesi (Top 5 Tahun Ini) - Agar grafik profesi lebih kaya data, kita pakai setahun
    const yearlyProfessionStats = {};
    leadsData.forEach(lead => {
        if (new Date(lead.created_at).getFullYear() === parseInt(selectedYear)) {
            const job = lead.pekerjaan || 'Lainnya';
            yearlyProfessionStats[job] = (yearlyProfessionStats[job] || 0) + 1;
        }
    });
    const professionChartData = Object.entries(yearlyProfessionStats)
      .map(([name, count]) => ({ profession: name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    return {
      monthlyStats,
      conversionChartData,
      professionChartData,
      pieChartData,
      kpi: {
          newLeads: currentMonthStats.total,
          growthRate: growthRate.toFixed(1),
          topSegment: topSegmentName,
          conversionRate: conversionRateKPI,
          totalActive: leadsData.filter(l => !l.is_archived).length // Total semua waktu
      },
      rawMonthStats: currentMonthStats
    };
  }, [leadsData, selectedYear, selectedMonth]);

  const kpiData = [
    { title: `Leads Masuk (${monthNames[selectedMonth]})`, value: analytics.kpi.newLeads, icon: TrendingUp, colorClass: "from-blue-500 to-blue-600" },
    { title: "Pertumbuhan (MoM)", value: `${analytics.kpi.growthRate > 0 ? '+' : ''}${analytics.kpi.growthRate}%`, icon: Target, colorClass: analytics.kpi.growthRate >= 0 ? "from-emerald-500 to-emerald-600" : "from-rose-500 to-rose-600" },
    { title: "Segmen Teratas (Bulan Ini)", value: analytics.kpi.topSegment, icon: Briefcase, colorClass: "from-purple-500 to-purple-600" },
    { title: `Konversi Sales (${monthNames[selectedMonth]})`, value: `${analytics.kpi.conversionRate}%`, icon: Users, colorClass: "from-amber-500 to-amber-600" }
  ];

  // Fungsi Generate PDF Laporan
  const handleDownloadReport = () => {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();

    // Header
    doc.setFontSize(18);
    doc.setTextColor(24, 75, 134); // Warna Biru BCA
    doc.text(`Laporan Analytics Bank Portal`, pageWidth / 2, 20, { align: 'center' });
    
    doc.setFontSize(11);
    doc.setTextColor(100);
    doc.text(`Periode: ${monthNames[selectedMonth]} ${selectedYear}`, pageWidth / 2, 28, { align: 'center' });
    doc.text(`Dicetak pada: ${new Date().toLocaleDateString('id-ID')}`, pageWidth / 2, 34, { align: 'center' });

    // Garis Pemisah
    doc.setLineWidth(0.5);
    doc.setDrawColor(200);
    doc.line(14, 40, pageWidth - 14, 40);

    // Section 1: KPI Summary
    doc.setFontSize(14);
    doc.setTextColor(0);
    doc.text("1. Ringkasan Kinerja Bulanan", 14, 50);

    const kpiRows = [
        ["Total Leads Baru", `${analytics.kpi.newLeads} Nasabah`],
        ["Leads Dihubungi", `${analytics.rawMonthStats.contacted} Nasabah`],
        ["Leads Tertarik (Closing)", `${analytics.rawMonthStats.interested} Nasabah`],
        ["Conversion Rate", `${analytics.kpi.conversionRate}%`],
        ["Pertumbuhan (vs Bulan Lalu)", `${analytics.kpi.growthRate > 0 ? '+' : ''}${analytics.kpi.growthRate}%`],
    ];

    autoTable(doc, {
        startY: 55,
        head: [['Metrik', 'Nilai']],
        body: kpiRows,
        theme: 'striped',
        headStyles: { fillColor: [24, 75, 134] },
        styles: { fontSize: 10 }
    });

    // Section 2: Distribusi Profesi
    let finalY = (doc).lastAutoTable.finalY + 15;
    doc.text("2. Distribusi Profesi (Top Segmen)", 14, finalY);

    const professionRows = Object.entries(analytics.rawMonthStats.professionStats)
        .sort((a, b) => b[1] - a[1])
        .map(([job, count]) => [job, count]);

    if (professionRows.length === 0) {
        doc.setFontSize(10);
        doc.setTextColor(150);
        doc.text("Tidak ada data profesi bulan ini.", 14, finalY + 10);
    } else {
        autoTable(doc, {
            startY: finalY + 5,
            head: [['Pekerjaan', 'Jumlah Nasabah']],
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
      <Helmet><title>Analytics | Bank Portal</title></Helmet>
      
      <div className="responsive-container p-3 sm:p-6 max-w-7xl mx-auto">
        {/* Header & Controls */}
        <div className="mb-6 border-b border-slate-200 dark:border-slate-700 pb-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-xl sm:text-2xl md:text-3xl font-bold mb-1 text-[#184b86] dark:text-white transition-colors">
                        Analytics Dashboard
                    </h1>
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                        Pantau performa dan tren leads per periode
                    </p>
                </div>

                {/* Filter Controls & Download */}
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

        {/* KPI Cards */}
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

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
          <MonthlyDepositsChart data={analytics.monthlyStats} />
          <ConversionRateChart data={analytics.conversionChartData} />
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