import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, RefreshCcw, Trash2, Search, Archive, Loader2 } from 'lucide-react';
import { Helmet } from 'react-helmet-async';
import leadService from '../services/leadService';
import Toast from '../components/Toast'; 
import ConfirmationModal from '../components/modal/ConfirmationModal'; 

const ArchivedLeadsPage = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [archivedLeads, setArchivedLeads] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  
  // State untuk Toast
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  // State untuk Modal Konfirmasi
  const [confirmModal, setConfirmModal] = useState({
    isOpen: false,
    title: '',
    message: '',
    type: 'neutral',
    action: null,
    isLoading: false
  });

  const fetchArchivedLeads = async () => {
    setIsLoading(true);
    try {
      const data = await leadService.getArchivedLeads();
      setArchivedLeads(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Gagal mengambil data arsip:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchArchivedLeads();
  }, []);

  // Membuka Modal Restore
  const openRestoreModal = (id) => {
    setConfirmModal({
      isOpen: true,
      title: 'Pulihkan Lead',
      message: 'Apakah Anda yakin ingin memulihkan lead ini ke daftar aktif? Lead akan muncul kembali di dashboard utama.',
      type: 'success',
      action: () => handleProcessRestore(id),
      isLoading: false
    });
  };

  // Membuka Modal Delete
  const openDeleteModal = (id) => {
    setConfirmModal({
      isOpen: true,
      title: 'Hapus Permanen',
      message: 'PERINGATAN: Data akan dihapus secara permanen dan TIDAK BISA dikembalikan. Apakah Anda yakin ingin melanjutkan?',
      type: 'danger',
      action: () => handleProcessDelete(id),
      isLoading: false
    });
  };

  const closeConfirmModal = () => {
    setConfirmModal(prev => ({ ...prev, isOpen: false }));
  };

  const handleProcessRestore = async (id) => {
    setConfirmModal(prev => ({ ...prev, isLoading: true }));
    try {
      await leadService.updateLead(id, { is_archived: false, archived_at: null });
      
      setToastMessage('Lead berhasil dipulihkan ke daftar aktif!');
      setShowToast(true);
      fetchArchivedLeads();
      closeConfirmModal();
    } catch (error) {
      console.error("Gagal memulihkan lead:", error);
      alert("Terjadi kesalahan saat memulihkan lead.");
      closeConfirmModal();
    }
  };

  const handleProcessDelete = async (id) => {
    setConfirmModal(prev => ({ ...prev, isLoading: true }));
    try {
      await leadService.deleteLead(id);
      
      setToastMessage('Data berhasil dihapus secara permanen.');
      setShowToast(true);
      fetchArchivedLeads();
      closeConfirmModal();
    } catch (error) {
      console.error("Gagal menghapus lead:", error);
      alert("Terjadi kesalahan saat menghapus data.");
      closeConfirmModal();
    }
  };

  // Filter pencarian di halaman arsip
  const filteredLeads = archivedLeads.filter(n => 
    (n.nama || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
    (n.pekerjaan || '').toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    // [UPDATE] Background dark mode
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800 transition-colors duration-300">
      <Helmet>
        <title>Arsip Leads | Bank Portal</title>
      </Helmet>
      <div className="responsive-container p-3 sm:p-6 max-w-7xl mx-auto">
        
        {/* Header */}
        <div className="mb-6">
          <button 
            onClick={() => navigate('/nasabah')}
            className="flex items-center gap-2 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white mb-4 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="font-medium text-sm">Kembali ke Daftar Aktif</span>
          </button>
          
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
                <Archive className="w-6 h-6 text-slate-600 dark:text-slate-400" />
                Arsip Leads
              </h1>
              <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
                Data leads yang tidak aktif atau ditunda. Akan dihapus otomatis setelah 30 hari.
              </p>
            </div>

            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Cari di arsip..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg text-sm focus:ring-2 focus:ring-slate-500 focus:border-transparent bg-white dark:bg-slate-900 text-slate-900 dark:text-white placeholder-slate-400 md:w-64 transition-colors"
              />
            </div>
          </div>
        </div>

        {/* List Arsip */}
        <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden transition-colors">
          {isLoading ? (
             <div className="p-12 flex justify-center"><Loader2 className="w-8 h-8 animate-spin text-blue-600"/></div>
          ) : filteredLeads.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-slate-50 dark:bg-slate-700/50 border-b border-slate-200 dark:border-slate-700">
                  <tr>
                    <th className="px-6 py-4 text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase">Nama Nasabah</th>
                    <th className="px-6 py-4 text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase">Pekerjaan</th>
                    <th className="px-6 py-4 text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase">Tanggal Arsip</th>
                    <th className="px-6 py-4 text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase">Sisa Waktu</th>
                    <th className="px-6 py-4 text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase text-center">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                  {filteredLeads.map((nasabah) => {
                    // Hitung sisa hari sebelum soft-delete
                    const archiveDateStr = nasabah.archived_at || nasabah.created_at;
                    const archiveDate = new Date(archiveDateStr); 
                    
                    const deleteDate = new Date(archiveDate);
                    deleteDate.setDate(deleteDate.getDate() + 30); // +30 hari
                    const now = new Date();
                    const diffTime = deleteDate - now;
                    const daysLeft = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

                    return (
                      <tr key={nasabah.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors">
                        <td className="px-6 py-4">
                          <p className="font-semibold text-slate-900 dark:text-white">{nasabah.nama}</p>
                          <p className="text-xs text-slate-500 dark:text-slate-400">{nasabah.telepon}</p>
                        </td>
                        <td className="px-6 py-4 text-sm text-slate-600 dark:text-slate-300">
                          {nasabah.pekerjaan}
                        </td>
                        <td className="px-6 py-4 text-sm text-slate-600 dark:text-slate-300">
                          {archiveDate.toLocaleDateString('id-ID')}
                        </td>
                        <td className="px-6 py-4">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            daysLeft <= 5 
                              ? 'bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-200' 
                              : 'bg-slate-100 dark:bg-slate-700 text-slate-800 dark:text-slate-300'
                          }`}>
                            {daysLeft > 0 ? `${daysLeft} hari` : 'Kedaluwarsa'}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center justify-center gap-2">
                            <button 
                              onClick={() => openRestoreModal(nasabah.id)}
                              className="p-2 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 rounded-lg transition-colors"
                              title="Pulihkan (Batalkan Arsip)"
                            >
                              <RefreshCcw className="w-4 h-4" />
                            </button>
                            <button 
                              onClick={() => openDeleteModal(nasabah.id)}
                              className="p-2 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                              title="Hapus Permanen"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-12 text-center">
              <div className="w-16 h-16 bg-slate-100 dark:bg-slate-700 rounded-full flex items-center justify-center mx-auto mb-4">
                <Archive className="w-8 h-8 text-slate-400 dark:text-slate-500" />
              </div>
              <h3 className="text-lg font-medium text-slate-900 dark:text-white">Arsip Kosong</h3>
              <p className="text-slate-500 dark:text-slate-400 mt-1">Tidak ada leads yang diarsipkan saat ini.</p>
            </div>
          )}
        </div>

        {/* Komponen Modal Konfirmasi */}
        <ConfirmationModal 
          isOpen={confirmModal.isOpen}
          onClose={closeConfirmModal}
          onConfirm={confirmModal.action}
          title={confirmModal.title}
          message={confirmModal.message}
          type={confirmModal.type}
          isLoading={confirmModal.isLoading}
        />

        {/* Komponen Toast */}
        <Toast 
          message={toastMessage}
          isVisible={showToast}
          onClose={() => setShowToast(false)}
          duration={3000} 
        />

      </div>
    </div>
  );
};

export default ArchivedLeadsPage;