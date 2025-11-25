import React, { useState, useEffect } from 'react';
import { Search, Calendar, User, ShieldAlert, Loader2, Eraser } from 'lucide-react';
import adminService from '../../services/adminService';
import ConfirmationModal from '../../components/modal/ConfirmationModal'; // Import Modal
import Toast from '../../components/Toast';

const AuditLogPage = () => {
  const [logs, setLogs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  
  // State Modal & Toast
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [isPruning, setIsPruning] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [toastMsg, setToastMsg] = useState('');

  const fetchLogs = async () => {
    try {
      const data = await adminService.getAuditLogs();
      setLogs(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Gagal memuat audit logs:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  const handlePruneLogs = async () => {
    setIsPruning(true);
    try {
        // Hapus log yang lebih tua dari 1 tahun
        const res = await adminService.pruneLogs(365); 
        
        setToastMsg(res.message);
        setShowToast(true);
        setIsConfirmOpen(false);
        fetchLogs(); // Refresh data
    } catch (error) {
        console.error("Gagal prune logs:", error);
        alert("Gagal membersihkan log: " + (error.response?.data?.message || error.message));
    } finally {
        setIsPruning(false);
    }
  };

  const filteredLogs = logs.filter(log => 
    (log.action || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
    (log.user_name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
    (log.details || '').toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getActionColor = (action) => {
    const act = (action || '').toUpperCase();
    if (act.includes('DELETE') || act.includes('PRUNE')) return 'bg-red-100 text-red-700 border-red-200';
    if (act.includes('UPDATE') || act.includes('EDIT')) return 'bg-amber-100 text-amber-700 border-amber-200';
    if (act.includes('LOGIN') || act.includes('ASSIGN')) return 'bg-emerald-100 text-emerald-700 border-emerald-200';
    return 'bg-blue-50 text-blue-700 border-blue-200';
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString('id-ID', {
      day: '2-digit', month: 'short', year: 'numeric',
      hour: '2-digit', minute: '2-digit'
    });
  };

  return (
    <div className="responsive-container p-3 sm:p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
        <div>
            <h1 className="text-2xl font-bold text-slate-800" style={{ color: '#184b86' }}>Audit Log</h1>
            <p className="text-slate-500 mt-1">Rekaman aktivitas dan keamanan sistem</p>
        </div>
        {/* Tombol Bersihkan Log */}
        <button 
            onClick={() => setIsConfirmOpen(true)}
            className="flex items-center gap-2 px-4 py-2 bg-red-50 text-red-600 border border-red-200 rounded-lg hover:bg-red-100 transition-colors font-medium text-sm"
        >
            <Eraser className="w-4 h-4" />
            Bersihkan Log Lama
        </button>
      </div>

      {/* Search Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm mb-6">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
          <input 
            type="text" 
            placeholder="Cari berdasarkan aksi, user, atau detail..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
          />
        </div>
      </div>

      {/* Table */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
        {isLoading ? (
          <div className="p-12 flex justify-center"><Loader2 className="w-8 h-8 animate-spin text-blue-600"/></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="px-6 py-4 text-xs font-semibold text-slate-600 uppercase w-48">Waktu</th>
                  <th className="px-6 py-4 text-xs font-semibold text-slate-600 uppercase w-48">User</th>
                  <th className="px-6 py-4 text-xs font-semibold text-slate-600 uppercase w-40">Aksi</th>
                  <th className="px-6 py-4 text-xs font-semibold text-slate-600 uppercase">Detail</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredLogs.length > 0 ? filteredLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4 text-sm text-slate-600 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-slate-400" />
                        {formatDate(log.created_at)}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 text-sm font-medium text-slate-800">
                        <User className="w-4 h-4 text-slate-400" />
                        {log.user_name || 'System'}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-2.5 py-1 rounded-md text-xs font-semibold border ${getActionColor(log.action)}`}>
                        {log.action}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-600">
                      {log.details}
                    </td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan="4" className="px-6 py-12 text-center text-slate-500">
                      <div className="flex flex-col items-center gap-2">
                        <ShieldAlert className="w-8 h-8 text-slate-300" />
                        <span>Belum ada data log aktivitas.</span>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Toast 
        isVisible={showToast} 
        message={toastMsg} 
        onClose={() => setShowToast(false)} 
      />

      <ConfirmationModal
        isOpen={isConfirmOpen}
        onClose={() => setIsConfirmOpen(false)}
        onConfirm={handlePruneLogs}
        title="Bersihkan Log Lama"
        message="Apakah Anda yakin ingin menghapus log aktivitas yang lebih tua dari 30 hari? Tindakan ini tidak dapat dibatalkan, namun akan meningkatkan performa database."
        type="danger"
        confirmLabel="Bersihkan Log"
        isLoading={isPruning}
      />
    </div>
  );
};

export default AuditLogPage;