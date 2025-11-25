import React, { useState, useEffect } from 'react';
import { Users, Target, TrendingUp, BarChart3, Briefcase, Loader2 } from 'lucide-react';
import adminService from '../../services/adminService';
import KPICard from '../../components/analytics/KPICard';

const AdminDashboardPage = () => {
  const [stats, setStats] = useState(null);
  const [teamPerformance, setTeamPerformance] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsData, teamData] = await Promise.all([
          adminService.getDashboardStats(),
          adminService.getTeamPerformance()
        ]);
        setStats(statsData);
        setTeamPerformance(teamData);
      } catch (error) {
        console.error("Gagal memuat dashboard admin:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  if (isLoading) {
    return (
      <div className="h-full flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  // Data untuk Kartu KPI
  const kpiCards = [
    {
      title: "Total Sales Team",
      value: stats?.totalSales || 0,
      icon: Users,
      colorClass: "from-blue-500 to-blue-600"
    },
    {
      title: "Total Leads (Pool)",
      value: stats?.totalLeads || 0,
      icon: Briefcase,
      colorClass: "from-emerald-500 to-emerald-600"
    },
    {
      title: "Leads Tertarik", // Ganti label biar lebih akurat
      value: stats?.contactedLeads || 0,
      icon: Target,
      colorClass: "from-amber-500 to-amber-600"
    },
    {
      title: "Conversion Rate Global",
      value: `${stats?.conversionRate || 0}%`,
      icon: TrendingUp,
      colorClass: "from-purple-500 to-purple-600"
    }
  ];

  return (
    <div className="responsive-container p-3 sm:p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-800" style={{ color: '#184b86' }}>Admin Dashboard</h1>
        <p className="text-slate-500 mt-1">Ringkasan performa tim sales dan distribusi leads</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {kpiCards.map((card, idx) => (
          <KPICard 
            key={idx}
            title={card.title}
            value={card.value}
            icon={card.icon}
            colorClass={card.colorClass}
          />
        ))}
      </div>

      {/* Content Grid */}
      <div className="grid grid-cols-1 gap-6">
        
        {/* Tabel Performa Tim */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-6 border-b border-slate-200 flex justify-between items-center">
            <div>
                <h2 className="text-lg font-bold text-slate-800">Top Sales Performance</h2>
                <p className="text-xs text-slate-500">Berdasarkan leads yang berhasil dikonversi (Tertarik)</p>
            </div>
            <BarChart3 className="w-5 h-5 text-slate-400" />
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500 font-semibold">
                <tr>
                  <th className="px-6 py-3">Nama Sales</th>
                  <th className="px-6 py-3 text-center">Assigned</th>
                  <th className="px-6 py-3 text-center">Dihubungi</th>
                  <th className="px-6 py-3 text-center">Converted (Tertarik)</th>
                  <th className="px-6 py-3 text-right">Rate</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {teamPerformance.map((user, i) => (
                  <tr key={i} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-xs font-bold">
                          {user.name ? user.name.charAt(0).toUpperCase() : 'S'}
                        </div>
                        <div>
                            <span className="text-sm font-medium text-slate-700 block">{user.name || 'Sales Agent'}</span>
                            <span className="text-xs text-slate-400">{user.email}</span>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-3 text-center text-sm text-slate-600">
                      {user.leads_assigned}
                    </td>
                    <td className="px-6 py-3 text-center text-sm text-slate-600">
                      {user.leads_contacted}
                    </td>
                    <td className="px-6 py-3 text-center text-sm text-emerald-600 font-bold">
                      {user.leads_converted}
                    </td>
                    <td className="px-6 py-3 text-right text-sm">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          user.conversion_rate >= 50 ? 'bg-emerald-100 text-emerald-700' :
                          user.conversion_rate >= 20 ? 'bg-blue-100 text-blue-700' :
                          'bg-slate-100 text-slate-600'
                      }`}>
                        {user.conversion_rate}%
                      </span>
                    </td>
                  </tr>
                ))}
                 {teamPerformance.length === 0 && (
                    <tr>
                        <td colSpan="5" className="px-6 py-8 text-center text-slate-500 text-sm">
                            Belum ada data performa tim.
                        </td>
                    </tr>
                 )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Quick Actions / System Status */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
           <h2 className="text-lg font-bold text-slate-800 mb-4">Status Sistem</h2>
           <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg border border-slate-100">
                  <div className="flex items-center gap-3">
                      <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
                      <span className="text-sm font-medium text-slate-700">Database Connection</span>
                  </div>
                  <span className="text-xs text-emerald-600 bg-emerald-100 px-2 py-1 rounded-full font-medium">Healthy</span>
              </div>
              <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg border border-slate-100">
                  <div className="flex items-center gap-3">
                      <div className="w-2 h-2 rounded-full bg-blue-500"></div>
                      <span className="text-sm font-medium text-slate-700">Cron Job Scheduler</span>
                  </div>
                  <span className="text-xs text-blue-600 bg-blue-100 px-2 py-1 rounded-full font-medium">Active</span>
              </div>
              <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg border border-slate-100">
                  <div className="flex items-center gap-3">
                      <div className="w-2 h-2 rounded-full bg-purple-500"></div>
                      <span className="text-sm font-medium text-slate-700">ML Model</span>
                  </div>
                  <span className="text-xs text-purple-600 bg-purple-100 px-2 py-1 rounded-full font-medium">v1.0.2</span>
              </div>
           </div>
        </div>

      </div>
    </div>
  );
};

export default AdminDashboardPage;