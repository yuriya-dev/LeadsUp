import React, { useEffect } from 'react';
import { FileText, X, DollarSign, Briefcase, Target, AlignLeft } from 'lucide-react';

const CreditDetailModal = ({ isOpen, onClose, credit }) => {
  
  // [BARU] Handle Escape Key
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };

    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
    }

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen || !credit) return null;

  const getStatusColor = (status) => {
      switch(status) {
          case 'approved': return 'text-emerald-600 bg-emerald-50 border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-400 dark:border-emerald-800';
          case 'rejected': return 'text-red-600 bg-red-50 border-red-200 dark:bg-red-900/30 dark:text-red-400 dark:border-red-800';
          default: return 'text-amber-600 bg-amber-50 border-amber-200 dark:bg-amber-900/30 dark:text-amber-400 dark:border-amber-800';
      }
  };

  const formatCurrency = (val) => `Rp ${Number(val).toLocaleString('id-ID')}`;

  return (
    <div 
      className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in"
      onClick={onClose} // [BARU] Enable Backdrop Click
    >
      <div 
        className="bg-white dark:bg-slate-800 rounded-xl shadow-2xl max-w-lg w-full overflow-hidden flex flex-col max-h-[90vh] transition-colors"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-700 flex justify-between items-center bg-slate-50 dark:bg-slate-800/50 shrink-0">
            <h3 className="font-bold text-slate-800 dark:text-white text-lg flex items-center gap-2">
                <FileText className="w-5 h-5 text-blue-600" /> Detail Pengajuan
            </h3>
            <button 
                onClick={onClose} 
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
            >
                <X className="w-5 h-5" />
            </button>
        </div>
        
        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-6 custom-scrollbar">
            {/* Status Banner */}
            <div className={`p-3 rounded-lg border flex justify-between items-center ${getStatusColor(credit.status)}`}>
                <span className="text-sm font-bold uppercase tracking-wide">Status Pengajuan</span>
                <span className="text-sm font-bold px-2 py-0.5 bg-white/50 dark:bg-black/20 rounded">
                    {credit.status === 'approved' ? 'DISETUJUI' : credit.status === 'rejected' ? 'DITOLAK' : 'MENUNGGU REVIEW'}
                </span>
            </div>

            {/* Informasi Utama */}
            <div>
                <h4 className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-3">Data Kredit</h4>
                <div className="grid grid-cols-2 gap-4">
                    <div className="p-3 bg-slate-50 dark:bg-slate-700/50 rounded-lg">
                        <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">Nama Nasabah</p>
                        <p className="font-semibold text-slate-900 dark:text-white">{credit.nama_nasabah}</p>
                    </div>
                    <div className="p-3 bg-slate-50 dark:bg-slate-700/50 rounded-lg">
                        <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">Nomor Telepon</p>
                        <p className="font-semibold text-slate-900 dark:text-white">{credit.telepon}</p>
                    </div>
                    <div className="p-3 bg-slate-50 dark:bg-slate-700/50 rounded-lg">
                        <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">Jenis Kredit</p>
                        <p className="font-semibold text-slate-900 dark:text-white">{credit.jenis_kredit}</p>
                    </div>
                     <div className="p-3 bg-slate-50 dark:bg-slate-700/50 rounded-lg">
                        <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">Tenor</p>
                        <p className="font-semibold text-slate-900 dark:text-white">{credit.tenor} Bulan</p>
                    </div>
                </div>
            </div>

             {/* Angka Keuangan */}
             <div>
                <h4 className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-3">Finansial</h4>
                <div className="space-y-3">
                    <div className="flex justify-between items-center p-3 border border-slate-200 dark:border-slate-700 rounded-lg">
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-lg">
                                <DollarSign className="w-4 h-4"/>
                            </div>
                            <span className="text-sm text-slate-600 dark:text-slate-300">Jumlah Pengajuan</span>
                        </div>
                        <span className="font-bold text-slate-900 dark:text-white">{formatCurrency(credit.jumlah_pengajuan)}</span>
                    </div>
                    <div className="flex justify-between items-center p-3 border border-slate-200 dark:border-slate-700 rounded-lg">
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 rounded-lg">
                                <Briefcase className="w-4 h-4"/>
                            </div>
                            <span className="text-sm text-slate-600 dark:text-slate-300">Penghasilan Bulanan</span>
                        </div>
                        <span className="font-bold text-slate-900 dark:text-white">{formatCurrency(credit.penghasilan_bulanan)}</span>
                    </div>
                </div>
            </div>

            {/* Detail Lain */}
            <div>
                <h4 className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-3">Informasi Tambahan</h4>
                <div className="space-y-4">
                    <div>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mb-1 flex items-center gap-1">
                            <Target className="w-3 h-3"/> Tujuan Kredit
                        </p>
                        <p className="text-sm text-slate-800 dark:text-slate-200 bg-slate-50 dark:bg-slate-700/50 p-3 rounded-lg border border-slate-100 dark:border-slate-700">
                            {credit.tujuan_kredit || '-'}
                        </p>
                    </div>
                    <div>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mb-1 flex items-center gap-1">
                            <AlignLeft className="w-3 h-3"/> Catatan Sales
                        </p>
                        <p className="text-sm text-slate-800 dark:text-slate-200 bg-slate-50 dark:bg-slate-700/50 p-3 rounded-lg border border-slate-100 dark:border-slate-700 italic">
                            "{credit.catatan || 'Tidak ada catatan'}"
                        </p>
                    </div>
                </div>
            </div>
            
            {/* Footer Info */}
            <div className="pt-4 border-t border-slate-100 dark:border-slate-700 flex justify-between text-xs text-slate-400 dark:text-slate-500">
                <span>Diajukan: {new Date(credit.created_at).toLocaleString('id-ID')}</span>
                {credit.sales_name && <span>Oleh: {credit.sales_name}</span>}
            </div>
        </div>
        
        {/* Footer Actions */}
        <div className="p-4 border-t border-slate-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 shrink-0 flex justify-end">
            <button 
                onClick={onClose} 
                className="px-6 py-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-200 font-medium rounded-lg hover:bg-slate-50 dark:hover:bg-slate-600 transition-colors"
            >
                Tutup
            </button>
        </div>
      </div>
    </div>
  );
};

export default CreditDetailModal;