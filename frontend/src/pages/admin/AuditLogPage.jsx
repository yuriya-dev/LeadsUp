import React, { useState, useEffect } from 'react';
import { Search, Calendar, User, ShieldAlert, Loader2, Eraser, ChevronLeft, ChevronRight } from 'lucide-react';
import { Helmet } from 'react-helmet-async';

import adminService from '../../services/adminService';
import ConfirmationModal from '../../components/modal/ConfirmationModal';
import Toast from '../../components/Toast';

const AuditLogPage = () => {
  const [logs, setLogs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const itemsPerPage = 10;
  
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [isPruning, setIsPruning] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [toastMsg, setToastMsg] = useState('');

  const fetchLogs = async (page = 1, search = '') => {
    setIsLoading(true);
    try {
      const response = await adminService.getAuditLogs(page, itemsPerPage, search);
      
      if (response.data) {
          setLogs(response.data);
          setTotalPages(response.pagination.totalPages);
          setTotalItems(response.pagination.total);
          setCurrentPage(response.pagination.page);
      } else {
          setLogs(Array.isArray(response) ? response : []);
      }
    } catch (error) {
      console.error("Gagal memuat audit logs:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
        fetchLogs(currentPage, searchQuery);
    }, 500);

    return () => clearTimeout(timer);
  }, [currentPage, searchQuery]);

  const handleSearchChange = (e) => {
      setSearchQuery(e.target.value);
      setCurrentPage(1);
  };

  const handlePruneLogs = async () => {
    setIsPruning(true);
    try {
        const res = await adminService.pruneLogs(365);
        setToastMsg(res.message);
        setShowToast(true);
        setIsConfirmOpen(false);
        fetchLogs(1, searchQuery);
    } catch (error) {
        console.error("Gagal prune logs:", error);
        alert("Gagal membersihkan log: " + (error.response?.data?.message || error.message));
    } finally {
        setIsPruning(false);
    }
  };

  const getActionColor = (action) => {
    const act = (action || '').toUpperCase();
    if (act.includes('DELETE') || act.includes('PRUNE')) return 'bg-red-100 text-red-700 border-red-200 dark:bg-red-900/30 dark:text-red-400 dark:border-red-800';
    if (act.includes('UPDATE') || act.includes('EDIT')) return 'bg-amber-100 text-amber-700 border-amber-200 dark:bg-amber-900/30 dark:text-amber-400 dark:border-amber-800';
    if (act.includes('LOGIN') || act.includes('ASSIGN') || act.includes('IMPORT')) return 'bg-emerald-100 text-emerald-700 border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-400 dark:border-emerald-800';
    return 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-900/30 dark:text-blue-400 dark:border-blue-800';
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString('id-ID', {
      day: '2-digit', month: 'short', year: 'numeric',
      hour: '2-digit', minute: '2-digit'
    });
  };

  const handlePrevPage = () => {
      if (currentPage > 1) setCurrentPage(prev => prev - 1);
  };

  const handleNextPage = () => {
      if (currentPage < totalPages) setCurrentPage(prev => prev + 1);
  };

  return (
    <div className="responsive-container p-3 sm:p-6 max-w-7xl mx-auto">
      <Helmet>
        <title>Audit Log | Bank Portal</title>
      </Helmet>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 sm:mb-8 pb-3 sm:pb-4 border-b border-slate-200 dark:border-slate-700 gap-4">
        <div>
            <h1 className="text-xl sm:text-2xl md:text-3xl font-bold mb-2 text-center sm:text-left text-[#184b86] dark:text-white transition-colors">Audit Log</h1>
            <p className="text-slate-500 dark:text-slate-400 mt-1">Rekaman aktivitas dan keamanan sistem</p>
        </div>
        <button 
            onClick={() => setIsConfirmOpen(true)}
            className="flex items-center gap-2 px-4 py-2 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-800 rounded-lg hover:bg-red-100 dark:hover:bg-red-900/30 transition-colors font-medium text-sm"
        >
            <Eraser className="w-4 h-4" />
            Bersihkan Log Lama
        </button>
      </div>

      <div className="bg-white dark:bg-slate-800 p-4 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm mb-6 transition-colors">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
          <input 
            type="text" 
            placeholder="Cari di seluruh log..." 
            value={searchQuery}
            onChange={handleSearchChange}
            className="w-full pl-10 pr-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
          />
        </div>
      </div>

      <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl shadow-sm overflow-hidden flex flex-col min-h-[500px] transition-colors">
        <div className="flex-1 overflow-x-auto">
            {isLoading ? (
            <div className="h-64 flex items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-blue-600"/></div>
            ) : (
            <table className="w-full text-left border-collapse">
                <thead className="bg-slate-50 dark:bg-slate-700/50 border-b border-slate-200 dark:border-slate-700">
                <tr>
                    <th className="px-6 py-4 text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase w-48">Waktu</th>
                    <th className="px-6 py-4 text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase w-48">User</th>
                    <th className="px-6 py-4 text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase w-40">Aksi</th>
                    <th className="px-6 py-4 text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase">Detail</th>
                </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                {logs.length > 0 ? logs.map((log) => (
                    <tr key={log.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors">
                    <td className="px-6 py-4 text-sm text-slate-600 dark:text-slate-400 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-slate-400 dark:text-slate-500" />
                        {formatDate(log.created_at)}
                        </div>
                    </td>
                    <td className="px-6 py-4">
                        <div className="flex items-center gap-2 text-sm font-medium text-slate-800 dark:text-slate-200">
                        <User className="w-4 h-4 text-slate-400 dark:text-slate-500" />
                        {log.user_name || 'System'}
                        </div>
                    </td>
                    <td className="px-6 py-4">
                        <span className={`inline-flex items-center px-2.5 py-1 rounded-md text-xs font-semibold border ${getActionColor(log.action)}`}>
                        {log.action}
                        </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-600 dark:text-slate-400">
                        {log.details}
                    </td>
                    </tr>
                )) : (
                    <tr>
                    <td colSpan="4" className="px-6 py-12 text-center text-slate-500 dark:text-slate-400">
                        <div className="flex flex-col items-center gap-2">
                        <ShieldAlert className="w-8 h-8 text-slate-300 dark:text-slate-600" />
                        <span>Tidak ada data log yang cocok.</span>
                        </div>
                    </td>
                    </tr>
                )}
                </tbody>
            </table>
            )}
        </div>

        <div className="px-6 py-4 border-t border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 flex items-center justify-between">
            <div className="text-sm text-slate-500 dark:text-slate-400">
                Total <span className="font-semibold text-slate-900 dark:text-white">{totalItems}</span> aktivitas
            </div>
            
            <div className="flex items-center gap-2">
                <button
                    onClick={handlePrevPage}
                    disabled={currentPage === 1 || isLoading}
                    className="p-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                    <ChevronLeft className="w-4 h-4" />
                </button>
                
                <span className="text-sm font-medium text-slate-700 dark:text-slate-300 px-2">
                    Halaman {currentPage} dari {totalPages || 1}
                </span>

                <button
                    onClick={handleNextPage}
                    disabled={currentPage === totalPages || isLoading}
                    className="p-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                    <ChevronRight className="w-4 h-4" />
                </button>
            </div>
        </div>

      </div>

      <Toast isVisible={showToast} message={toastMsg} onClose={() => setShowToast(false)} />
      <ConfirmationModal
        isOpen={isConfirmOpen}
        onClose={() => setIsConfirmOpen(false)}
        onConfirm={handlePruneLogs}
        title="Bersihkan Log Lama"
        message="Hapus log aktivitas yang lebih tua dari 365 hari? Tindakan ini permanen."
        type="danger"
        confirmLabel="Bersihkan Log"
        isLoading={isPruning}
      />
    </div>
  );
};

export default AuditLogPage;