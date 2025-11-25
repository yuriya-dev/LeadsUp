import React, { useState, useEffect } from 'react';
import { BarChart3, Trophy, Target, TrendingUp, Download, Loader2 } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell } from 'recharts';
import { Helmet } from 'react-helmet-async';

import adminService from '../../services/adminService';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

const AdminPerformancePage = () => {
  const [performanceData, setPerformanceData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const data = await adminService.getTeamPerformance();
        setPerformanceData(Array.isArray(data) ? data : []);
      } catch (error) {
        console.error("Gagal memuat performa tim:", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  // Hitung Top Performer
  const topSales = performanceData.length > 0 ? performanceData[0] : null;
  const totalRevenue = performanceData.reduce((sum, item) => sum + item.potential_revenue, 0);

  const downloadReport = () => {
    const doc = new jsPDF();
    doc.text('Laporan Performa Tim Sales', 14, 20);
    doc.setFontSize(10);
    doc.text(`Dicetak pada: ${new Date().toLocaleDateString('id-ID')}`, 14, 28);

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
      startY: 35,
    });

    doc.save('team_performance_report.pdf');
  };

  if (isLoading) {
    return <div className="flex justify-center items-center h-96"><Loader2 className="w-8 h-8 animate-spin text-blue-600" /></div>;
  }

  return (
    <div className="responsive-container p-3 sm:p-6 max-w-7xl mx-auto">
      <Helmet>
        <title>Admin Performance | Bank Portal</title>
      </Helmet>

      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800" style={{ color: '#184b86' }}>Performa Tim</h1>
          <p className="text-slate-500 mt-1">Analisis kinerja dan pencapaian target sales agent</p>
        </div>
        <button 
            onClick={downloadReport}
            className="flex items-center gap-2 px-4 py-2.5 text-white rounded-lg shadow-sm transition-colors font-medium text-sm"
            style={{ backgroundColor: '#184b86' }}
        >
          <Download className="w-4 h-4" />
          Unduh Laporan
        </button>
      </div>

      {/* Highlights Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        {/* Top Sales */}
        <div className="bg-linear-to-br from-yellow-400 to-orange-500 rounded-xl p-6 text-white shadow-lg relative overflow-hidden">
            <div className="relative z-10">
                <div className="flex items-center gap-3 mb-2">
                    <div className="p-2 bg-white/20 rounded-lg"><Trophy className="w-6 h-6" /></div>
                    <h3 className="font-bold text-lg">Top Performer</h3>
                </div>
                <p className="text-3xl font-bold mt-2">{topSales ? topSales.name : '-'}</p>
                <p className="text-sm opacity-90 mt-1">
                    {topSales ? `Rp ${topSales.potential_revenue.toLocaleString('id-ID')}` : 'Belum ada data'}
                </p>
            </div>
            <Trophy className="absolute -right-4 -bottom-4 w-32 h-32 text-white/10 rotate-12" />
        </div>

        {/* Total Revenue */}
        <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
            <div className="flex items-center gap-3 mb-2">
                <div className="p-2 bg-emerald-100 rounded-lg"><TrendingUp className="w-6 h-6 text-emerald-600" /></div>
                <h3 className="font-bold text-slate-700">Potensi Revenue</h3>
            </div>
            <p className="text-2xl font-bold text-slate-900 mt-2">Rp {totalRevenue.toLocaleString('id-ID')}</p>
            <p className="text-sm text-slate-500 mt-1">Dari total leads tertarik</p>
        </div>

        {/* Rata-rata Konversi */}
        <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
            <div className="flex items-center gap-3 mb-2">
                <div className="p-2 bg-blue-100 rounded-lg"><Target className="w-6 h-6 text-blue-600" /></div>
                <h3 className="font-bold text-slate-700">Avg. Konversi</h3>
            </div>
            <p className="text-2xl font-bold text-slate-900 mt-2">
                {performanceData.length > 0 
                    ? (performanceData.reduce((acc, curr) => acc + curr.conversion_rate, 0) / performanceData.length).toFixed(1) 
                    : 0}%
            </p>
            <p className="text-sm text-slate-500 mt-1">Rata-rata keberhasilan tim</p>
        </div>
      </div>

      {/* Chart Comparison */}
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm mb-8">
        <h3 className="text-lg font-bold text-slate-800 mb-6">Perbandingan Aktivitas Sales</h3>
        <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
                <BarChart
                    data={performanceData}
                    margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                >
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                    <XAxis dataKey="name" tick={{fontSize: 12}} />
                    <YAxis />
                    <Tooltip cursor={{fill: 'transparent'}} />
                    <Legend />
                    <Bar dataKey="leads_assigned" name="Ditugaskan" fill="#94a3b8" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="leads_contacted" name="Dihubungi" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="leads_interested" name="Tertarik" fill="#10b981" radius={[4, 4, 0, 0]} />
                </BarChart>
            </ResponsiveContainer>
        </div>
      </div>

      {/* Detail Table */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-200">
            <h3 className="text-lg font-bold text-slate-800">Detail Kinerja Individu</h3>
        </div>
        <div className="overflow-x-auto">
            <table className="w-full text-left">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500 font-semibold">
                    <tr>
                        <th className="px-6 py-4">Nama Sales</th>
                        <th className="px-6 py-4 text-center">Leads (Total)</th>
                        <th className="px-6 py-4 text-center">Dihubungi</th>
                        <th className="px-6 py-4 text-center">Tertarik</th>
                        <th className="px-6 py-4 text-center">Konversi</th>
                        <th className="px-6 py-4 text-right">Potensi Revenue</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                    {performanceData.map((item, index) => (
                        <tr key={item.id} className="hover:bg-slate-50 transition-colors">
                            <td className="px-6 py-4 font-medium text-slate-900">
                                {index + 1}. {item.name}
                            </td>
                            <td className="px-6 py-4 text-center text-slate-600">{item.leads_assigned}</td>
                            <td className="px-6 py-4 text-center text-slate-600">{item.leads_contacted}</td>
                            <td className="px-6 py-4 text-center text-emerald-600 font-medium">{item.leads_interested}</td>
                            <td className="px-6 py-4 text-center">
                                <span className={`px-2 py-1 rounded text-xs font-bold ${
                                    item.conversion_rate > 50 ? 'bg-emerald-100 text-emerald-700' : 
                                    item.conversion_rate > 25 ? 'bg-blue-100 text-blue-700' : 
                                    'bg-slate-100 text-slate-600'
                                }`}>
                                    {item.conversion_rate}%
                                </span>
                            </td>
                            <td className="px-6 py-4 text-right font-medium text-slate-900">
                                Rp {item.potential_revenue.toLocaleString('id-ID')}
                            </td>
                        </tr>
                    ))}
                    {performanceData.length === 0 && (
                        <tr>
                            <td colSpan="6" className="px-6 py-8 text-center text-slate-500">Belum ada data kinerja.</td>
                        </tr>
                    )}
                </tbody>
            </table>
        </div>
      </div>
    </div>
  );
};

export default AdminPerformancePage;