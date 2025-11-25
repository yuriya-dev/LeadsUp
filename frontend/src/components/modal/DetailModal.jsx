import React from 'react';
import { Phone, X, User, Briefcase, MapPin, Heart, Calendar, FileText, Activity } from 'lucide-react'; 

// Konfigurasi field dengan dukungan Fallback Key (snake_case vs camelCase)
const DATA_CONFIG = [
  // SECTION: Hasil Interaksi Terakhir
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

const DetailModal = ({ isOpen, onClose, nasabah }) => {
  if (!isOpen || !nasabah) return null;

  const ICON_COLOR = '#184b86';

  // Helper untuk mengambil nilai dengan aman
  const getValue = (item, field) => {
    let val = item[field.key] || item[field.fallback];
    
    // [PERBAIKAN] Handle nilai kosong agar lebih deskriptif
    if (val === null || val === undefined || val === '') {
        if (field.key === 'ketertarikan') return 'Belum Ditentukan';
        if (field.key === 'catatan') return 'Belum ada catatan sales.';
        return '-';
    }
    
    // Format tampilan khusus untuk status agar lebih rapi (Title Case)
    if (field.key === 'status_kontak' || field.key === 'ketertarikan') {
        // Ganti dash dengan spasi dan kapitalkan huruf awal
        return val.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
    }

    return `${val}${field.suffix || ''}`;
  };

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

        {/* Content */}
        <div className="p-4 sm:p-6 space-y-4 sm:space-y-6">
          {DATA_CONFIG.map((section, sectionIndex) => (
            <div key={sectionIndex}>
              {/* Header Bagian */}
              <h3 className="text-xs sm:text-sm font-semibold text-slate-500 uppercase tracking-wide mb-3 sm:mb-4">
                {section.header}
              </h3>
              
              {/* Grid Kolom Field */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
                {section.fields.map((field, fieldIndex) => {
                  const Icon = field.icon;
                  // Khusus catatan, kita buat full width jika di desktop agar terbaca jelas
                  const isFullWidth = field.key === 'catatan';

                  return (
                    <div 
                      key={fieldIndex} 
                      className={`flex items-start gap-2 sm:gap-3 p-2.5 sm:p-3 bg-slate-50 rounded-lg ${isFullWidth ? 'md:col-span-2' : ''}`}
                    >
                      <Icon className="w-4 h-4 sm:w-5 sm:h-5 mt-0.5 shrink-0" style={{ color: ICON_COLOR }} />
                      <div className="min-w-0">
                        <p className="text-xs text-slate-500 mb-1">{field.label}</p>
                        <p className="font-semibold text-sm sm:text-base text-slate-900 wrap-break-word">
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