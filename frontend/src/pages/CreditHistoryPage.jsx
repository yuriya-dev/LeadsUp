import React, { useState, useEffect } from 'react';
import { FileText, Search, Calendar, DollarSign, User, Clock, CheckCircle, XCircle, Loader2, Eye, X, Briefcase, AlignLeft, Target } from 'lucide-react';
import leadService from '../services/leadService';
import { useAuth } from '../context/AuthContext';
import ConfirmationModal from '../components/modal/ConfirmationModal'; // Import Modal
import Toast from '../components/Toast'; // Import Toast

// [BARU] Komponen Modal Detail Kredit Internal
const CreditDetailModal = ({ isOpen, onClose, credit }) => {
  if (!isOpen || !credit) return null;

  const getStatusColor = (status) => {
      switch(status) {
          case 'approved': return 'text-emerald-600 bg-emerald-50 border-emerald-200';
          case 'rejected': return 'text-red-600 bg-red-50 border-red-200';
          default: return 'text-amber-600 bg-amber-50 border-amber-200';
      }
  };

  const formatCurrency = (val) => `Rp ${Number(val).toLocaleString('id-ID')}`;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in">
      <div className="bg-white rounded-xl shadow-2xl max-w-lg w-full overflow-hidden flex flex-col max-h-[90vh]">
        <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50 shrink-0">
            <h3 className="font-bold text-slate-800 text-lg flex items-center gap-2">
                <FileText className="w-5 h-5 text-blue-600" /> Detail Pengajuan
            </h3>
            <button onClick={onClose} className="text-slate-400 hover:text-slate-600 transition-colors">
                <X className="w-5 h-5" />
            </button>
        </div>
        
        <div className="p-6 overflow-y-auto space-y-6">
            {/* Status Banner */}
            <div className={`p-3 rounded-lg border flex justify-between items-center ${getStatusColor(credit.status)}`}>
                <span className="text-sm font-bold uppercase tracking-wide">Status Pengajuan</span>
                <span className="text-sm font-bold px-2 py-0.5 bg-white/50 rounded">
                    {credit.status === 'approved' ? 'DISETUJUI' : credit.status === 'rejected' ? 'DITOLAK' : 'MENUNGGU REVIEW'}
                </span>
            </div>

            {/* Informasi Utama */}
            <div>
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Data Kredit</h4>
                <div className="grid grid-cols-2 gap-4">
                    <div className="p-3 bg-slate-50 rounded-lg">
                        <p className="text-xs text-slate-500 mb-1">Nama Nasabah</p>
                        <p className="font-semibold text-slate-900">{credit.nama_nasabah}</p>
                    </div>
                    <div className="p-3 bg-slate-50 rounded-lg">
                        <p className="text-xs text-slate-500 mb-1">Nomor Telepon</p>
                        <p className="font-semibold text-slate-900">{credit.telepon}</p>
                    </div>
                    <div className="p-3 bg-slate-50 rounded-lg">
                        <p className="text-xs text-slate-500 mb-1">Jenis Kredit</p>
                        <p className="font-semibold text-slate-900">{credit.jenis_kredit}</p>
                    </div>
                     <div className="p-3 bg-slate-50 rounded-lg">
                        <p className="text-xs text-slate-500 mb-1">Tenor</p>
                        <p className="font-semibold text-slate-900">{credit.tenor} Bulan</p>
                    </div>
                </div>
            </div>

             {/* Angka Keuangan */}
             <div>
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Finansial</h4>
                <div className="space-y-3">
                    <div className="flex justify-between items-center p-3 border border-slate-200 rounded-lg">
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-blue-100 text-blue-600 rounded-lg"><DollarSign className="w-4 h-4"/></div>
                            <span className="text-sm text-slate-600">Jumlah Pengajuan</span>
                        </div>
                        <span className="font-bold text-slate-900">{formatCurrency(credit.jumlah_pengajuan)}</span>
                    </div>
                    <div className="flex justify-between items-center p-3 border border-slate-200 rounded-lg">
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-emerald-100 text-emerald-600 rounded-lg"><Briefcase className="w-4 h-4"/></div>
                            <span className="text-sm text-slate-600">Penghasilan Bulanan</span>
                        </div>
                        <span className="font-bold text-slate-900">{formatCurrency(credit.penghasilan_bulanan)}</span>
                    </div>
                </div>
            </div>

            {/* Detail Lain */}
            <div>
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Informasi Tambahan</h4>
                <div className="space-y-4">
                    <div>
                        <p className="text-xs text-slate-500 mb-1 flex items-center gap-1"><Target className="w-3 h-3"/> Tujuan Kredit</p>
                        <p className="text-sm text-slate-800 bg-slate-50 p-3 rounded-lg border border-slate-100">
                            {credit.tujuan_kredit || '-'}
                        </p>
                    </div>
                    <div>
                        <p className="text-xs text-slate-500 mb-1 flex items-center gap-1"><AlignLeft className="w-3 h-3"/> Catatan Sales</p>
                        <p className="text-sm text-slate-800 bg-slate-50 p-3 rounded-lg border border-slate-100 italic">
                            "{credit.catatan || 'Tidak ada catatan'}"
                        </p>
                    </div>
                </div>
            </div>
            
            {/* Footer Info */}
            <div className="pt-4 border-t border-slate-100 flex justify-between text-xs text-slate-400">
                <span>Diajukan: {new Date(credit.created_at).toLocaleString('id-ID')}</span>
                {credit.sales_name && <span>Oleh: {credit.sales_name}</span>}
            </div>
        </div>
        
        <div className="p-4 border-t border-slate-100 bg-slate-50 shrink-0 flex justify-end">
            <button onClick={onClose} className="px-6 py-2 bg-white border border-slate-300 text-slate-700 font-medium rounded-lg hover:bg-slate-50 transition-colors">
                Tutup
            </button>
        </div>
      </div>
    </div>
  );
};

const CreditHistoryPage = () => {
  const [credits, setCredits] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const { user } = useAuth();
  const isAdmin = user?.user_metadata?.role === 'admin';
  
  // State Modal & Toast
  const [selectedCredit, setSelectedCredit] = useState(null); // Data untuk modal detail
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

  const getStatusBadge = (status) => {
      switch(status) {
          case 'approved': return <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-100 text-emerald-700 border border-emerald-200"><CheckCircle className="w-3 h-3"/> Disetujui</span>;
          case 'rejected': return <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-700 border border-red-200"><XCircle className="w-3 h-3"/> Ditolak</span>;
          default: return <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-amber-100 text-amber-700 border border-amber-200"><Clock className="w-3 h-3"/> Menunggu</span>;
      }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <div className="p-4 sm:p-6 max-w-7xl mx-auto">
        
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-slate-800" style={{ color: '#184b86' }}>Riwayat Pengajuan Kredit</h1>
          <p className="text-slate-500 mt-1">Daftar semua pengajuan kredit yang telah masuk</p>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm mb-6">
          <div className="relative">
             <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
             <input 
               type="text" 
               placeholder="Cari nama nasabah atau jenis kredit..." 
               value={searchQuery}
               onChange={(e) => setSearchQuery(e.target.value)}
               className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
             />
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
           {isLoading ? (
              <div className="p-12 flex justify-center"><Loader2 className="w-8 h-8 animate-spin text-blue-600"/></div>
           ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                   <thead className="bg-slate-50 border-b border-slate-200">
                      <tr>
                         <th className="px-6 py-4 text-xs font-semibold text-slate-600 uppercase">Tanggal</th>
                         <th className="px-6 py-4 text-xs font-semibold text-slate-600 uppercase">Nama Nasabah</th>
                         <th className="px-6 py-4 text-xs font-semibold text-slate-600 uppercase">Jenis Kredit</th>
                         <th className="px-6 py-4 text-xs font-semibold text-slate-600 uppercase text-right">Jumlah (Rp)</th>
                         <th className="px-6 py-4 text-xs font-semibold text-slate-600 uppercase text-center">Tenor</th>
                         {isAdmin && <th className="px-6 py-4 text-xs font-semibold text-slate-600 uppercase">Sales</th>}
                         <th className="px-6 py-4 text-xs font-semibold text-slate-600 uppercase text-center">Status</th>
                         <th className="px-6 py-4 text-xs font-semibold text-slate-600 uppercase text-center">Aksi</th>
                      </tr>
                   </thead>
                   <tbody className="divide-y divide-slate-100">
                      {filteredCredits.length > 0 ? filteredCredits.map((item) => (
                         <tr key={item.id} className="hover:bg-slate-50 transition-colors">
                            <td className="px-6 py-4 text-sm text-slate-600 whitespace-nowrap">
                                <div className="flex items-center gap-2">
                                   <Calendar className="w-4 h-4 text-slate-400" />
                                   {new Date(item.created_at).toLocaleDateString('id-ID')}
                                </div>
                            </td>
                            <td className="px-6 py-4 font-medium text-slate-900">{item.nama_nasabah}</td>
                            <td className="px-6 py-4 text-sm text-slate-600">{item.jenis_kredit}</td>
                            <td className="px-6 py-4 text-sm text-slate-900 text-right font-medium">
                                {Number(item.jumlah_pengajuan).toLocaleString('id-ID')}
                            </td>
                            <td className="px-6 py-4 text-sm text-slate-600 text-center">{item.tenor} Bln</td>
                            {isAdmin && (
                                <td className="px-6 py-4 text-sm text-slate-600">
                                    <div className="flex items-center gap-1.5">
                                        <User className="w-3.5 h-3.5 text-slate-400" />
                                        {item.sales_name}
                                    </div>
                                </td>
                            )}
                            <td className="px-6 py-4 text-center">
                                {getStatusBadge(item.status)}
                            </td>
                            <td className="px-6 py-4 text-center">
                                <div className="flex justify-center gap-2">
                                    {/* Tombol Detail (Untuk Semua User) */}
                                    <button 
                                        onClick={() => openDetailModal(item)}
                                        className="p-1.5 bg-slate-100 text-slate-600 rounded hover:bg-slate-200 transition-colors"
                                        title="Lihat Detail"
                                    >
                                        <Eye className="w-4 h-4" />
                                    </button>

                                    {/* Tombol Admin (Hanya jika Pending & User Admin) */}
                                    {isAdmin && item.status === 'pending' && (
                                        <>
                                            <button 
                                                onClick={() => openApproveModal(item.id, item.nama_nasabah)}
                                                className="p-1.5 bg-emerald-50 text-emerald-600 rounded hover:bg-emerald-100 transition-colors"
                                                title="Setujui"
                                            >
                                                <CheckCircle className="w-4 h-4" />
                                            </button>
                                            <button 
                                                onClick={() => openRejectModal(item.id, item.nama_nasabah)}
                                                className="p-1.5 bg-red-50 text-red-600 rounded hover:bg-red-100 transition-colors"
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
                             <td colSpan={isAdmin ? 8 : 7} className="px-6 py-12 text-center text-slate-500">
                                Belum ada data pengajuan kredit.
                             </td>
                          </tr>
                      )}
                   </tbody>
                </table>
              </div>
           )}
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