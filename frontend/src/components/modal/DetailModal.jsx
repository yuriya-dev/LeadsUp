import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Phone, X, User, Briefcase, MapPin, Heart, Calendar, FileText, Activity, MessageCircle, Archive, RefreshCcw, Loader2, ClipboardList } from 'lucide-react'; 
import leadService from '../../services/leadService';
import ConfirmationModal from './ConfirmationModal';

const DATA_CONFIG = [
  {
    header: 'Hasil Interaksi Terakhir',
    fields: [
      { icon: Activity, label: 'Status Kontak', key: 'status_kontak', fallback: 'statusKontak' },
      { icon: Heart, label: 'Ketertarikan', key: 'ketertarikan' },
      { icon: FileText, label: 'Catatan Sales', key: 'catatan' },
    ]
  },
  {
    header: 'Informasi Umum',
    fields: [
      { icon: User, label: 'Nama Lengkap', key: 'nama' },
      { icon: Phone, label: 'Nomor Telepon', key: 'telepon' },
      { icon: Calendar, label: 'Umur', key: 'umur', suffix: ' tahun' },
      { icon: User, label: 'Jenis Kelamin', key: 'jenis_kelamin', fallback: 'jenisKelamin' },
    ]
  },
  {
    header: 'Pekerjaan & Industri',
    fields: [
      { icon: Briefcase, label: 'Pekerjaan', key: 'pekerjaan' },
      { icon: Briefcase, label: 'Sektor Industri', key: 'sektor_industri', fallback: 'sektorIndustri' },
    ]
  },
  {
    header: 'Informasi Penting',
    fields: [
      { icon: Heart, label: 'Status Pernikahan', key: 'status_pernikahan', fallback: 'statusPernikahan' },
      { icon: MapPin, label: 'Domisili', key: 'domisili' },
    ]
  },
];

const DetailModal = ({ isOpen, onClose, nasabah, onUpdateStatus, onDataChange }) => {
  const navigate = useNavigate();
  const [confirmModal, setConfirmModal] = useState({ isOpen: false, isLoading: false });
  
  // Handle Escape Key & Backdrop Click
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };

    if (isOpen) window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !nasabah) return null;

  const ICON_COLOR = '#184b86';

  const getValue = (item, field) => {
    let val = item[field.key] || item[field.fallback];
    
    if (val === null || val === undefined || val === '') {
        if (field.key === 'ketertarikan') return 'Belum Ditentukan';
        if (field.key === 'catatan') return 'Belum ada catatan sales.';
        return '-';
    }
    
    if (field.key === 'status_kontak' || field.key === 'ketertarikan') {
        return val.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
    }

    if (field.key === 'telepon') {
        let phone = val.toString().replace(/\D/g, '');
        if (phone.startsWith('0')) {
            phone = '62' + phone.slice(1);
        } 
        else if (phone.startsWith('8')) {
            phone = '62' + phone;
        }

        return `+${phone.replace(/(\d{2})(\d{3,4})(\d{4})(\d{3,})?/, '$1 $2 $3 $4').trim()}`; 
    }

    return `${val}${field.suffix || ''}`;
  };

  const handleWhatsApp = () => {
    let phone = (nasabah.telepon || '').toString().replace(/\D/g, '');
    if (phone.startsWith('0')) phone = '62' + phone.slice(1);
    else if (phone.startsWith('8')) phone = '62' + phone;
    
    const message = `Halo Bpk/Ibu ${nasabah.nama}, saya dari Bank XYZ ingin menawarkan program deposito spesial.`;
    window.open(`https://wa.me/${phone}?text=${encodeURIComponent(message)}`, '_blank');
  };

  const handleArchive = async () => {
      setConfirmModal({ ...confirmModal, isLoading: true });
      try {
          await leadService.archiveLead(nasabah.id);
          if (onDataChange) onDataChange(); 
          setConfirmModal({ isOpen: false, isLoading: false });
          onClose(); 
      } catch (error) {
          console.error("Gagal arsip:", error);
          alert("Gagal mengarsipkan lead.");
          setConfirmModal({ isOpen: false, isLoading: false });
      }
  };

  return (
    <>
    <div 
      className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-3 sm:p-4"
      onClick={onClose}
    >
      <div 
        className="bg-white dark:bg-slate-800 rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto flex flex-col transition-colors"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="sticky top-0 p-4 sm:p-6 flex items-center justify-between bg-[#184b86] z-10 shrink-0 rounded-t-xl">
          <div className="min-w-0 flex-1">
            <h2 className="text-lg sm:text-xl font-bold text-white truncate">Detail Lead</h2>
            <p className="text-xs sm:text-sm text-blue-100 mt-1 truncate">{nasabah.nama}</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-white/20 rounded-lg transition-colors shrink-0 ml-2">
            <X className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
          </button>
        </div>

        {/* Content */}
        <div className="p-4 sm:p-6 space-y-6 overflow-y-auto">
          {DATA_CONFIG.map((section, sectionIndex) => (
            <div key={sectionIndex}>
              <h3 className="text-xs sm:text-sm font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide mb-3">
                {section.header}
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {section.fields.map((field, fieldIndex) => {
                  const Icon = field.icon;
                  const isFullWidth = field.key === 'catatan';
                  return (
                    <div key={fieldIndex} className={`flex items-start gap-3 p-3 bg-slate-50 dark:bg-slate-700/50 rounded-lg border border-slate-100 dark:border-slate-700 ${isFullWidth ? 'md:col-span-2' : ''}`}>
                      <div className="mt-0.5 p-1.5 bg-white dark:bg-slate-800 rounded-md shadow-sm shrink-0">
                        <Icon className="w-4 h-4" style={{ color: ICON_COLOR }} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs text-slate-500 dark:text-slate-400 mb-0.5">{field.label}</p>
                        <p className="font-semibold text-sm text-slate-900 dark:text-white break-words leading-snug">
                          {getValue(nasabah, field)}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
        
        {/* Footer Actions */}
        <div className="p-4 sm:p-6 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-200 dark:border-slate-700 shrink-0 grid grid-cols-2 sm:flex sm:flex-row gap-2 sm:gap-3">
          {/* Baris 1 Tombol */}
          <button
             onClick={() => setConfirmModal({ isOpen: true, isLoading: false })}
             className="flex items-center justify-center gap-2 px-4 py-2.5 bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-lg hover:bg-slate-300 dark:hover:bg-slate-600 font-medium transition-colors text-sm col-span-1"
             title="Arsipkan Lead"
          >
             <Archive className="w-4 h-4" /> <span className="hidden sm:inline">Arsip</span>
          </button>
          
          <button
             onClick={() => navigate(`/form-kredit/${nasabah.id}`)}
             className="flex items-center justify-center gap-2 px-4 py-2.5 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 rounded-lg hover:bg-emerald-200 dark:hover:bg-emerald-900/50 font-medium transition-colors text-sm col-span-1"
             title="Form Kredit"
          >
             <FileText className="w-4 h-4" /> <span className="hidden sm:inline">Kredit</span>
          </button>

          <div className="hidden sm:block sm:flex-1"></div>

          {/* Baris 2 Tombol */}
          <button
            onClick={handleWhatsApp}
            className="flex items-center justify-center gap-2 px-4 py-2.5 bg-green-600 text-white rounded-lg hover:bg-green-700 font-medium transition-colors text-sm shadow-sm col-span-1"
          >
            <MessageCircle className="w-4 h-4" /> WA
          </button>

          {onUpdateStatus && (
            <button
              onClick={() => { onUpdateStatus(nasabah); }}
              className="flex items-center justify-center gap-2 px-4 py-2.5 bg-[#184b86] text-white rounded-lg hover:bg-[#0f3a6b] font-medium transition-colors text-sm shadow-sm col-span-1"
            >
              <FileText className="w-4 h-4" /> Update
            </button>
          )}
        </div>
      </div>
    </div>

    {/* Modal Konfirmasi Arsip */}
    <ConfirmationModal
        isOpen={confirmModal.isOpen}
        onClose={() => setConfirmModal({ ...confirmModal, isOpen: false })}
        onConfirm={handleArchive}
        title="Konfirmasi Arsip"
        message="Arsipkan lead ini? Data akan hilang dari daftar aktif."
        type="neutral"
        confirmLabel="Ya, Arsipkan"
        isLoading={confirmModal.isLoading}
    />
    </>
  );
};

export default DetailModal;