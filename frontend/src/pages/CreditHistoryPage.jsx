import React, { useState, useEffect } from 'react';
import { FileText, Search, Calendar, ChevronLeft, ChevronRight ,User, Clock, CheckCircle, XCircle, Loader2, Eye, X, Briefcase, AlignLeft, Target } from 'lucide-react';
import { Helmet } from 'react-helmet-async';
import leadService from '../services/leadService';
import { useAuth } from '../context/AuthContext';
import ConfirmationModal from '../components/modal/ConfirmationModal'; 
import Toast from '../components/Toast'; 
import CreditDetailModal from '../components/modal/CreditDetailModal';

const CreditHistoryPage = () => {
  const [credits, setCredits] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const { user } = useAuth();
  const isAdmin = user?.user_metadata?.role === 'admin';

  // State Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  
  // State Modal & Toast
  const [selectedCredit, setSelectedCredit] = useState(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);

  const [confirmModal, setConfirmModal] = useState({
    isOpen: false,
    type: 'neutral',
    title: '',
    message: '',
    action: null,
    isLoading: false
  });
  const [showToast, setShowToast] = useState(false);
  const [toastMsg, setToastMsg] = useState('');

  const fetchCredits = async () => {
    setIsLoading(true);
    try {
      const data = await leadService.getCredits();
      setCredits(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Gagal memuat riwayat kredit:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchCredits();
  }, []);

  // --- Handler Modal ---
  const openDetailModal = (credit) => {
      setSelectedCredit(credit);
      setIsDetailOpen(true);
  };

  const openApproveModal = (id, nama) => {
    setConfirmModal({
      isOpen: true,
      type: 'success',
      title: 'Setujui Pengajuan',
      message: `Apakah Anda yakin ingin MENYETUJUI pengajuan kredit atas nama ${nama}? Nilai pengajuan akan dicatat sebagai revenue.`,
      action: () => processStatusUpdate(id, 'approved')
    });
  };

  const openRejectModal = (id, nama) => {
    setConfirmModal({
      isOpen: true,
      type: 'danger',
      title: 'Tolak Pengajuan',
      message: `Apakah Anda yakin ingin MENOLAK pengajuan kredit atas nama ${nama}?`,
      action: () => processStatusUpdate(id, 'rejected')
    });
  };

  const processStatusUpdate = async (id, newStatus) => {
      setConfirmModal(prev => ({ ...prev, isLoading: true }));
      try {
          await leadService.updateCreditStatus(id, newStatus);
          setToastMsg(`Status berhasil diubah menjadi ${newStatus}`);
          setShowToast(true);
          fetchCredits(); // Refresh data
          setConfirmModal(prev => ({ ...prev, isOpen: false }));
      } catch (error) {
          alert("Gagal update status: " + error.message);
          setConfirmModal(prev => ({ ...prev, isLoading: false }));
      }
  };

  const filteredCredits = credits.filter(item => 
    (item.nama_nasabah || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
    (item.jenis_kredit || '').toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Hitung index data
  const totalPages = Math.ceil(filteredCredits.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedCredits = filteredCredits.slice(startIndex, endIndex);

  const handlePrevPage = () => {
    if (currentPage > 1) setCurrentPage(prev => prev - 1);
  };

  const handleNextPage = () => {
    if (currentPage < totalPages) setCurrentPage(prev => prev + 1);
  };

  const getStatusBadge = (status) => {
      switch(status) {
          case 'approved': return <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-100 text-emerald-700 border border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-400 dark:border-emerald-800"><CheckCircle className="w-3 h-3"/> Disetujui</span>;
          case 'rejected': return <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-700 border border-red-200 dark:bg-red-900/30 dark:text-red-400 dark:border-red-800"><XCircle className="w-3 h-3"/> Ditolak</span>;
          default: return <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-amber-100 text-amber-700 border border-amber-200 dark:bg-amber-900/30 dark:text-amber-400 dark:border-amber-800"><Clock className="w-3 h-3"/> Menunggu</span>;
      }
  };

  return (
    // [UPDATE] Background Gradient & Transition
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800 transition-colors duration-300">
      <Helmet>
        <title>Riwayat Pengajuan | Bank Portal</title>
      </Helmet>        
      <div className="responsive-container p-3 sm:p-6 max-w-7xl mx-auto">
        
        {/* Header */}
        <div className="mb-4 sm:mb-8 pb-3 sm:pb-4 border-b border-slate-200 dark:border-slate-700">
          <h1 className="text-xl sm:text-2xl md:text-3xl font-bold mb-2 text-center sm:text-left text-[#184b86] dark:text-white transition-colors">Riwayat Pengajuan Kredit</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Daftar semua pengajuan kredit yang telah masuk</p>
        </div>

        {/* Search Bar */}
        <div className="bg-white dark:bg-slate-800 p-4 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm mb-6 transition-colors">
          <div className="relative">
             <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
             <input 
               type="text" 
               placeholder="Cari nama nasabah atau jenis kredit..." 
               value={searchQuery}
               onChange={(e) => setSearchQuery(e.target.value)}
               className="w-full pl-10 pr-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-slate-900 text-slate-900 dark:text-white placeholder-slate-400 transition-colors"
             />
          </div>
        </div>

        {/* Table */}
        <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl shadow-sm overflow-hidden transition-colors">
           {isLoading ? (
              <div className="p-12 flex justify-center"><Loader2 className="w-8 h-8 animate-spin text-blue-600"/></div>
           ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                   <thead className="bg-slate-50 dark:bg-slate-700/50 border-b border-slate-200 dark:border-slate-700">
                      <tr>
                         <th className="px-6 py-4 text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase">Tanggal</th>
                         <th className="px-6 py-4 text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase">Nama Nasabah</th>
                         <th className="px-6 py-4 text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase">Jenis Kredit</th>
                         <th className="px-6 py-4 text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase text-right">Jumlah (Rp)</th>
                         <th className="px-6 py-4 text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase text-center">Tenor</th>
                         {isAdmin && <th className="px-6 py-4 text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase">Sales</th>}
                         <th className="px-6 py-4 text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase text-center">Status</th>
                         <th className="px-6 py-4 text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase text-center">Aksi</th>
                      </tr>
                   </thead>
                   <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                      {/* [UPDATE] Menggunakan paginatedCredits bukan filteredCredits */}
                      {paginatedCredits.length > 0 ? paginatedCredits.map((item) => (
                         <tr key={item.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors">
                            <td className="px-6 py-4 text-sm text-slate-600 dark:text-slate-400 whitespace-nowrap">
                                <div className="flex items-center gap-2">
                                   <Calendar className="w-4 h-4 text-slate-400 dark:text-slate-500" />
                                   {new Date(item.created_at).toLocaleDateString('id-ID')}
                                </div>
                            </td>
                            <td className="px-6 py-4 font-medium text-slate-900 dark:text-white">{item.nama_nasabah}</td>
                            <td className="px-6 py-4 text-sm text-slate-600 dark:text-slate-400">{item.jenis_kredit}</td>
                            <td className="px-6 py-4 text-sm text-slate-900 dark:text-white text-right font-medium">
                                {Number(item.jumlah_pengajuan).toLocaleString('id-ID')}
                            </td>
                            <td className="px-6 py-4 text-sm text-slate-600 dark:text-slate-400 text-center">{item.tenor} Bln</td>
                            {isAdmin && (
                                <td className="px-6 py-4 text-sm text-slate-600 dark:text-slate-400">
                                    <div className="flex items-center gap-1.5">
                                        <User className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500" />
                                        {item.sales_name}
                                    </div>
                                </td>
                            )}
                            <td className="px-6 py-4 text-center">
                                {getStatusBadge(item.status)}
                            </td>
                            <td className="px-6 py-4 text-center">
                                <div className="flex justify-center gap-2">
                                    <button 
                                        onClick={() => openDetailModal(item)}
                                        className="p-1.5 bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 rounded hover:bg-slate-200 dark:hover:bg-slate-600 transition-colors"
                                        title="Lihat Detail"
                                    >
                                        <Eye className="w-4 h-4" />
                                    </button>

                                    {isAdmin && item.status === 'pending' && (
                                        <>
                                            <button 
                                                onClick={() => openApproveModal(item.id, item.nama_nasabah)}
                                                className="p-1.5 bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 rounded hover:bg-emerald-100 dark:hover:bg-emerald-900/50 transition-colors"
                                                title="Setujui"
                                            >
                                                <CheckCircle className="w-4 h-4" />
                                            </button>
                                            <button 
                                                onClick={() => openRejectModal(item.id, item.nama_nasabah)}
                                                className="p-1.5 bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 rounded hover:bg-red-100 dark:hover:bg-red-900/50 transition-colors"
                                                title="Tolak"
                                            >
                                                <XCircle className="w-4 h-4" />
                                            </button>
                                        </>
                                    )}
                                </div>
                            </td>
                         </tr>
                      )) : (
                          <tr>
                             <td colSpan={isAdmin ? 8 : 7} className="px-6 py-12 text-center text-slate-500 dark:text-slate-400">
                                {isAdmin 
                                    ? "Belum ada data pengajuan kredit dari seluruh sales." 
                                    : "Anda belum memiliki riwayat pengajuan kredit."}
                             </td>
                          </tr>
                      )}
                   </tbody>
                </table>
              </div>
           )}
        </div>

        {/* Pagination Controls */}
        <div className="px-6 py-4 border-t border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 flex items-center justify-between rounded-b-xl mt-[-1px] relative z-10">
          <div className="text-sm text-slate-500 dark:text-slate-400">
              Menampilkan <span className="font-medium text-slate-900 dark:text-white">{Math.min(startIndex + 1, filteredCredits.length)} - {Math.min(endIndex, filteredCredits.length)}</span> dari <span className="font-medium text-slate-900 dark:text-white">{filteredCredits.length}</span> data
          </div>
          
          <div className="flex items-center gap-2">
              <button
                  onClick={handlePrevPage}
                  disabled={currentPage === 1 || isLoading}
                  className="p-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                  <ChevronLeft className="w-4 h-4" />
              </button>
              
              {/* Simple Page Indicator */}
              <div className="hidden sm:flex gap-1">
                  {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                      let pageNum = i + 1;
                      if (totalPages > 5 && currentPage > 3) pageNum = currentPage - 2 + i;
                      if (pageNum > totalPages) return null;
                      
                      return (
                          <button
                              key={pageNum}
                              onClick={() => setCurrentPage(pageNum)}
                              className={`w-8 h-8 text-xs font-medium rounded-lg border transition-colors ${
                                  currentPage === pageNum
                                      ? 'bg-blue-600 text-white border-blue-600'
                                      : 'bg-white dark:bg-slate-700 text-slate-600 dark:text-slate-300 border-slate-300 dark:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-600'
                              }`}
                          >
                              {pageNum}
                          </button>
                      );
                  })}
              </div>

              <button
                  onClick={handleNextPage}
                  disabled={currentPage === totalPages || isLoading}
                  className="p-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                  <ChevronRight className="w-4 h-4" />
              </button>
          </div>
        </div>
      
      <Toast isVisible={showToast} message={toastMsg} onClose={() => setShowToast(false)} />
      
      {/* Modal Konfirmasi (Approve/Reject) */}
      <ConfirmationModal 
        isOpen={confirmModal.isOpen}
        onClose={() => setConfirmModal({ ...confirmModal, isOpen: false })}
        onConfirm={confirmModal.action}
        title={confirmModal.title}
        message={confirmModal.message}
        type={confirmModal.type}
        isLoading={confirmModal.isLoading}
        confirmLabel={confirmModal.type === 'danger' ? 'Tolak' : 'Setujui'}
      />

      {/* Modal Detail Kredit */}
      <CreditDetailModal 
         isOpen={isDetailOpen}
         onClose={() => setIsDetailOpen(false)}
         credit={selectedCredit}
      />
      </div>
    </div>
  );
};

export default CreditHistoryPage;