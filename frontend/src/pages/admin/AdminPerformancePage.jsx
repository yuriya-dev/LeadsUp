import React, { useState, useEffect } from 'react';
import { BarChart3, Trophy, Target, TrendingUp, Download, Loader2 } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Helmet } from 'react-helmet-async';
import adminService from '../../services/adminService';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { useTheme } from '../../context/ThemeContext';

const AdminPerformancePage = () => {
  const [performanceData, setPerformanceData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const { darkMode } = useTheme();

  // State Filter Waktu
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth()); // 0 = Jan
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  
  const monthNames = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  const years = Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - i);

  // Fetch Data terpanggil saat selectedMonth/Year berubah
  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      try {
        // Kirim month + 1 karena backend/database biasanya expect 1-12, sedangkan JS 0-11
        const data = await adminService.getTeamPerformance(selectedMonth + 1, selectedYear);
        setPerformanceData(Array.isArray(data) ? data : []);
      } catch (error) {
        console.error("Gagal memuat performa tim:", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, [selectedMonth, selectedYear]);

  // Hitung Top Performer
  const topSales = performanceData.length > 0 ? performanceData[0] : null;
  const totalRevenue = performanceData.reduce((sum, item) => sum + item.potential_revenue, 0);

  const downloadReport = () => {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();

    // Header
    doc.setFontSize(18);
    doc.setTextColor(24, 75, 134);
    doc.text('Laporan Performa Tim Sales', pageWidth / 2, 20, { align: 'center' });
    
    doc.setFontSize(11);
    doc.setTextColor(100);
    doc.text(`Periode: ${monthNames[selectedMonth]} ${selectedYear}`, pageWidth / 2, 28, { align: 'center' });
    doc.text(`Dicetak pada: ${new Date().toLocaleDateString('id-ID')}`, pageWidth / 2, 34, { align: 'center' });

    const tableColumn = ["Nama Sales", "Assigned", "Dihubungi", "Tertarik", "Konversi (%)", "Potensi Revenue"];
    const tableRows = performanceData.map(item => [
      item.name,
      item.leads_assigned,
      item.leads_contacted,
      item.leads_interested,
      `${item.conversion_rate}%`,
      `Rp ${item.potential_revenue.toLocaleString('id-ID')}`
    ]);

    autoTable(doc, {
      head: [tableColumn],
      body: tableRows,
      startY: 40,
      headStyles: { fillColor: [24, 75, 134] },
      theme: 'grid'
    });

    doc.save(`Laporan_Performa_Tim_${monthNames[selectedMonth]}_${selectedYear}.pdf`);
  };

  if (isLoading) {
    return <div className="flex justify-center items-center h-96 bg-slate-50 dark:bg-slate-900"><Loader2 className="w-8 h-8 animate-spin text-blue-600" /></div>;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800 transition-colors duration-300">
      <Helmet>
        <title>Admin Performance | Bank Portal</title>
      </Helmet>

      <div className="responsive-container p-3 sm:p-6 max-w-7xl mx-auto">     
        {/* Header */}
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-6 pb-4 border-b border-slate-200 dark:border-slate-700 gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl md:text-3xl font-bold mb-1 text-slate-800 dark:text-white transition-colors">Performa Tim</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">Analisis kinerja dan pencapaian target sales agent</p>
          </div>
          
          <div className="flex flex-wrap gap-2 items-center w-full lg:w-auto">
            {/* Filter Bulan & Tahun */}
            <div className="flex items-center bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg p-1">
                <select 
                    value={selectedMonth}
                    onChange={(e) => setSelectedMonth(Number(e.target.value))}
                    className="bg-transparent text-sm text-slate-700 dark:text-slate-200 py-2 pl-2 pr-6 border-none focus:ring-0 cursor-pointer"
                >
                    {monthNames.map((m, i) => (
                        <option key={i} value={i} className="dark:bg-slate-800">{m}</option>
                    ))}
                </select>
                <div className="w-px h-6 bg-slate-200 dark:bg-slate-700 mx-1"></div>
                <select 
                    value={selectedYear}
                    onChange={(e) => setSelectedYear(Number(e.target.value))}
                    className="bg-transparent text-sm text-slate-700 dark:text-slate-200 py-2 pl-2 pr-6 border-none focus:ring-0 cursor-pointer"
                >
                    {years.map((y) => (
                        <option key={y} value={y} className="dark:bg-slate-800">{y}</option>
                    ))}
                </select>
            </div>

            <button 
                onClick={downloadReport}
                className="flex items-center justify-center gap-2 px-4 py-2 text-white rounded-lg shadow-sm transition-colors font-medium text-sm bg-[#184b86] hover:bg-[#0f3a6b]"
            >
              <Download className="w-4 h-4" />
              <span className="hidden sm:inline">Unduh PDF</span>
            </button>
          </div>
        </div>

        {/* Highlights Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {/* Top Sales */}
          <div className="bg-gradient-to-br from-yellow-400 to-orange-500 rounded-xl p-6 text-white shadow-lg relative overflow-hidden">
              <div className="relative z-10">
                  <div className="flex items-center gap-3 mb-2">
                      <div className="p-2 bg-white dark:bg-slate-800/20 rounded-lg text-yellow-600 dark:text-white">
                          <Trophy className="w-6 h-6" />
                      </div>
                      <h3 className="font-bold text-lg">Top Performer</h3>
                  </div>
                  <p className="text-3xl font-bold mt-2 truncate">{topSales ? topSales.name : '-'}</p>
                  <p className="text-sm opacity-90 mt-1">
                      {topSales ? `Rp ${topSales.potential_revenue.toLocaleString('id-ID')}` : 'Belum ada data'}
                  </p>
              </div>
              <Trophy className="absolute -right-4 -bottom-4 w-32 h-32 text-white/10 rotate-12" />
          </div>

          {/* Total Revenue */}
          <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-6 shadow-sm transition-colors">
              <div className="flex items-center gap-3 mb-2">
                  <div className="p-2 bg-emerald-100 dark:bg-emerald-900/30 rounded-lg"><TrendingUp className="w-6 h-6 text-emerald-600 dark:text-emerald-400" /></div>
                  <h3 className="font-bold text-slate-700 dark:text-slate-200">Potensi Revenue</h3>
              </div>
              <p className="text-2xl font-bold text-slate-900 dark:text-white mt-2">Rp {totalRevenue.toLocaleString('id-ID')}</p>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Akumulasi pendapatan potensial</p>
          </div>

          {/* Rata-rata Konversi */}
          <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-6 shadow-sm transition-colors">
              <div className="flex items-center gap-3 mb-2">
                  <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg"><Target className="w-6 h-6 text-blue-600 dark:text-blue-400" /></div>
                  <h3 className="font-bold text-slate-700 dark:text-slate-200">Avg. Konversi</h3>
              </div>
              <p className="text-2xl font-bold text-slate-900 dark:text-white mt-2">
                  {performanceData.length > 0 
                      ? (performanceData.reduce((acc, curr) => acc + curr.conversion_rate, 0) / performanceData.length).toFixed(1) 
                      : 0}%
              </p>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Rata-rata keberhasilan tim</p>
          </div>
        </div>

        {/* Chart Comparison */}
        <div className="bg-white dark:bg-slate-800 p-6 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm mb-8 transition-colors">
          <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-6">Perbandingan Aktivitas Sales</h3>
          <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                      data={performanceData}
                      margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                  >
                      <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" className="dark:stroke-slate-700" />
                      <XAxis dataKey="name" tick={{fontSize: 12, fill: 'currentColor'}} className="dark:text-slate-400" />
                      <YAxis tick={{fill: 'currentColor'}} className="dark:text-slate-400" />
                      <Tooltip 
                          cursor={{fill: 'transparent'}} 
                          contentStyle={{ 
                              backgroundColor: darkMode ? '#1e293b' : '#fff', 
                              borderColor: darkMode ? '#334155' : '#e2e8f0', 
                              color: darkMode ? '#fff' : '#000' 
                          }}
                      />
                      <Legend />
                      <Bar dataKey="leads_assigned" name="Ditugaskan" fill="#94a3b8" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="leads_contacted" name="Dihubungi" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="leads_interested" name="Tertarik" fill="#10b981" radius={[4, 4, 0, 0]} />
                  </BarChart>
              </ResponsiveContainer>
          </div>
        </div>

        {/* Detail Table */}
        <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl shadow-sm overflow-hidden transition-colors">
          <div className="p-6 border-b border-slate-200 dark:border-slate-700">
              <h3 className="text-lg font-bold text-slate-800 dark:text-white">Detail Kinerja Individu</h3>
          </div>
          <div className="overflow-x-auto">
              <table className="w-full text-left">
                  <thead className="bg-slate-50 dark:bg-slate-700/50 text-xs uppercase text-slate-500 dark:text-slate-400 font-semibold">
                      <tr>
                          <th className="px-6 py-4">Nama Sales</th>
                          <th className="px-6 py-4 text-center">Leads (Total)</th>
                          <th className="px-6 py-4 text-center">Dihubungi</th>
                          <th className="px-6 py-4 text-center">Tertarik</th>
                          <th className="px-6 py-4 text-center">Konversi</th>
                          <th className="px-6 py-4 text-right">Potensi Revenue</th>
                      </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                      {performanceData.map((item, index) => (
                          <tr key={item.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors">
                              <td className="px-6 py-4 font-medium text-slate-900 dark:text-slate-100">
                                  {index + 1}. {item.name}
                              </td>
                              <td className="px-6 py-4 text-center text-slate-600 dark:text-slate-400">{item.leads_assigned}</td>
                              <td className="px-6 py-4 text-center text-slate-600 dark:text-slate-400">{item.leads_contacted}</td>
                              <td className="px-6 py-4 text-center text-emerald-600 dark:text-emerald-400 font-medium">{item.leads_interested}</td>
                              <td className="px-6 py-4 text-center">
                                  <span className={`px-2 py-1 rounded text-xs font-bold ${
                                      item.conversion_rate > 50 ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' : 
                                      item.conversion_rate > 25 ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' : 
                                      'bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-400'
                                  }`}>
                                      {item.conversion_rate}%
                                  </span>
                              </td>
                              <td className="px-6 py-4 text-right font-medium text-slate-900 dark:text-slate-100">
                                  Rp {item.potential_revenue.toLocaleString('id-ID')}
                              </td>
                          </tr>
                      ))}
                      {performanceData.length === 0 && (
                          <tr>
                              <td colSpan="6" className="px-6 py-8 text-center text-slate-500 dark:text-slate-400 text-sm">Belum ada data kinerja.</td>
                          </tr>
                      )}
                  </tbody>
              </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminPerformancePage;