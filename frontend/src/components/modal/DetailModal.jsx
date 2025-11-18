import React from 'react';
import { Phone, X, User, Briefcase, MapPin, Heart, Calendar } from 'lucide-react'; 
// Asumsi semua import Lucide sudah ada di file utama

// Memisahkan konfigurasi data untuk detail nasabah
const DATA_CONFIG = [
  {
    header: 'Informasi Umum',
    fields: [
      { icon: User, label: 'Nama Lengkap', key: 'nama', suffix: '' },
      { icon: Phone, label: 'Nomor Telepon', key: 'telepon', suffix: '' },
      { icon: Calendar, label: 'Umur', key: 'umur', suffix: ' tahun' },
      { icon: User, label: 'Jenis Kelamin', key: 'jenisKelamin', suffix: '' },
    ]
  },
  {
    header: 'Pekerjaan & Industri',
    fields: [
      { icon: Briefcase, label: 'Pekerjaan', key: 'pekerjaan', suffix: '' },
      { icon: Briefcase, label: 'Sektor Industri', key: 'sektorIndustri', suffix: '' },
    ]
  },
  {
    header: 'Informasi Penting',
    fields: [
      { icon: Heart, label: 'Status Pernikahan', key: 'statusPernikahan', suffix: '' },
      { icon: MapPin, label: 'Domisili', key: 'domisili', suffix: '' },
    ]
  },
];


// Komponen DetailModal yang sudah disingkat
const DetailModal = ({ isOpen, onClose, nasabah }) => {
  if (!isOpen || !nasabah) return null;

  const ICON_COLOR = '#184b86';

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-3 sm:p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 p-4 sm:p-6 flex items-center justify-between rounded-t-xl" style={{ background: ICON_COLOR }}>
          <div className="min-w-0 flex-1">
            <h2 className="text-lg sm:text-xl font-bold text-white truncate">Detail Lead</h2>
            <p className="text-xs sm:text-sm text-blue-100 mt-1 truncate">{nasabah.nama}</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-white/20 rounded-lg transition-colors shrink-0 ml-2"
          >
            <X className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
          </button>
        </div>

        {/* Content - Menggunakan MAP */}
        <div className="p-4 sm:p-6 space-y-4 sm:space-y-6">
          {DATA_CONFIG.map((section, sectionIndex) => (
            <div key={sectionIndex}>
              {/* Header Bagian (Informasi Umum, Pekerjaan, dll) */}
              <h3 className="text-xs sm:text-sm font-semibold text-slate-500 uppercase tracking-wide mb-3 sm:mb-4">
                {section.header}
              </h3>
              
              {/* Grid Kolom Field */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
                {section.fields.map((field, fieldIndex) => {
                  const Icon = field.icon;
                  return (
                    <div 
                      key={fieldIndex} 
                      className="flex items-start gap-2 sm:gap-3 p-2.5 sm:p-3 bg-slate-50 rounded-lg"
                    >
                      <Icon className="w-4 h-4 sm:w-5 sm:h-5 mt-0.5 shrink-0" style={{ color: ICON_COLOR }} />
                      <div className="min-w-0">
                        <p className="text-xs text-slate-500 mb-1">{field.label}</p>
                        <p className="font-semibold text-sm sm:text-base text-slate-900 wrap-break-word">
                          {nasabah[field.key]}
                          {field.suffix}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
        
        {/* Footer */}
        <div className="p-4 sm:p-6 bg-slate-50 border-t border-slate-200 rounded-b-xl">
          <button
            onClick={onClose}
            className="w-full px-6 py-2.5 sm:py-3 bg-slate-800 text-white rounded-lg hover:bg-slate-900 font-medium transition-colors text-sm sm:text-base"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
};

export default DetailModal;

// Note: Anda harus memindahkan DATA_CONFIG ke luar komponen DetailModal 
// (atau di atasnya) agar tidak dibuat ulang setiap kali render.