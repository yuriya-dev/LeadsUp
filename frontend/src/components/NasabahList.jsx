import React from 'react';
import { Eye, Phone, FileText, User, Clock, MessageCircle } from 'lucide-react';

const NasabahList = ({ data, onViewDetail, onAction, startIndex = 0 }) => {
  
  const getPriorityBadge = (priority) => {
    const p = (priority || '').toLowerCase();
    switch (p) {
      case 'high':
        return { label: 'High', class: 'bg-rose-100 text-rose-700 border-rose-200 dark:bg-rose-900/30 dark:text-rose-300 dark:border-rose-800' };
      case 'medium':
        return { label: 'Medium', class: 'bg-amber-100 text-amber-700 border-amber-200 dark:bg-amber-900/30 dark:text-amber-300 dark:border-amber-800' };
      case 'low':
        return { label: 'Low', class: 'bg-emerald-100 text-emerald-700 border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-300 dark:border-emerald-800' };
      default:
        return { label: priority || '-', class: 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-700 dark:text-slate-300 dark:border-slate-600' };
    }
  };

  const getStatusBadge = (status) => {
    const s = (status || '').toLowerCase();
    // Normalisasi status untuk badge
    if (s === 'contacted') {
      return { label: 'Contacted', class: 'bg-emerald-100 text-emerald-700 border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-300 dark:border-emerald-800' };
    } else if (s === 'follow-up' || s === 'follow_up') {
      return { label: 'Follow Up', class: 'bg-amber-100 text-amber-700 border-amber-200 dark:bg-amber-900/30 dark:text-amber-300 dark:border-amber-800' };
    } else if (s === 'not-contacted' || s === 'not_contacted') {
      return { label: 'Not Contacted', class: 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-700 dark:text-slate-300 dark:border-slate-600' };
    } else {
      return { label: status || 'New', class: 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-700 dark:text-slate-300 dark:border-slate-600' };
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString('id-ID', {
      day: 'numeric', month: 'short', year: 'numeric'
    });
  };

  // Helper Format Nomor Telepon yang Lebih Cerdas
  const formatPhoneNumber = (phone) => {
    if (!phone) return '-';
    let cleaned = phone.toString().replace(/\D/g, ''); // Hapus non-digit

    // Logika Normalisasi ke 62
    if (cleaned.startsWith('0')) {
      // 0812... -> 62812...
      cleaned = '62' + cleaned.slice(1);
    } else if (cleaned.startsWith('8')) {
      // 812... -> 62812... (Kasus angka 0 di depan hilang)
      cleaned = '62' + cleaned;
    } 
    // Jika sudah 62... biarkan saja

    // Format visual: +62 812 3456 7890
    return `+${cleaned.replace(/(\d{2})(\d{3,4})(\d{4})(\d{3,})?/, '$1 $2 $3 $4').trim()}`;
  };

  // Fungsi WhatsApp dengan Pesan Template
  const handleWhatsApp = (telepon, nama) => {
    let cleaned = telepon.toString().replace(/\D/g, '');
    
    // Normalisasi nomor untuk URL API WhatsApp
    if (cleaned.startsWith('0')) {
      cleaned = '62' + cleaned.slice(1);
    } else if (cleaned.startsWith('8')) {
      cleaned = '62' + cleaned;
    }

    const message = `Halo Bpk/Ibu ${nama}, saya dari Bank BCA. Kami memiliki penawaran produk perbankan yang mungkin sesuai dengan kebutuhan Bapak/Ibu. Apakah berkenan jika saya menjelaskan lebih lanjut? Terima kasih.`;
    
    const whatsappUrl = `https://wa.me/${cleaned}?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
  };

  return (
    // [UPDATE] Background & Border Container
    <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg border border-slate-200 dark:border-slate-700 overflow-hidden transition-colors">
      {/* Desktop Table View */}
      <div className="desktop-table hidden md:block overflow-x-auto">
        <table className="w-full">
          {/* [UPDATE] Header Background */}
          <thead className="bg-slate-50 dark:bg-slate-700/50 border-b border-slate-200 dark:border-slate-700">
            <tr>
              <th className="px-6 py-4 text-left text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wider w-12 whitespace-nowrap">No</th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wider whitespace-nowrap">Nama</th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wider whitespace-nowrap">Telepon</th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wider whitespace-nowrap">Pekerjaan</th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wider whitespace-nowrap">Status</th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wider whitespace-nowrap">Terakhir Kontak</th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wider whitespace-nowrap">Prioritas</th>
              <th className="px-6 py-4 text-center text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wider whitespace-nowrap">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
            {data.map((nasabah, index) => {
              const rawStatus = nasabah.status_kontak || nasabah.statusKontak || '';
              const statusBadge = getStatusBadge(rawStatus);
              const priorityBadge = getPriorityBadge(nasabah.prioritas);
              const lastContactDate = nasabah.updated_at || nasabah.created_at;
              const uniqueKey = nasabah.id ? `${nasabah.id}-${index}` : `row-${index}`;

              const statusLower = rawStatus.toLowerCase();
              const shouldShowDate = statusLower.includes('contacted') && !statusLower.includes('not') || statusLower.includes('follow');

              return (
                // [UPDATE] Hover Row
                <tr key={uniqueKey} className="hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors">
                  <td className="px-6 py-4 text-sm text-slate-500 dark:text-slate-400 whitespace-nowrap">
                    {startIndex + index + 1}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full flex items-center justify-center shrink-0" style={{ background: '#184b86' }}>
                        <span className="text-sm font-semibold text-white">{(nasabah.nama || '?').charAt(0)}</span>
                      </div>
                      <div>
                        <p className="font-semibold text-slate-900 dark:text-white truncate max-w-[150px]">{nasabah.nama}</p>
                        <p className="text-xs text-slate-500 dark:text-slate-400 truncate max-w-[150px]">{nasabah.domisili}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-700 dark:text-slate-300 font-medium whitespace-nowrap">
                    {formatPhoneNumber(nasabah.telepon)}
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-700 dark:text-slate-300 whitespace-nowrap">{nasabah.pekerjaan}</td>
                  
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold border ${statusBadge.class}`}>
                      {statusBadge.label}
                    </span>
                  </td>

                  <td className="px-6 py-4 text-sm text-slate-600 dark:text-slate-400 whitespace-nowrap">
                    {shouldShowDate ? (
                      <div className="flex items-center gap-2">
                        <Clock className="w-4 h-4 text-slate-400 dark:text-slate-500" />
                        {formatDate(lastContactDate)}
                      </div>
                    ) : (
                      <span className="text-slate-400 dark:text-slate-600 pl-2">-</span>
                    )}
                  </td>

                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold border ${priorityBadge.class}`}>
                      {priorityBadge.label}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex gap-2 justify-center">
                      <button 
                        onClick={() => onViewDetail(nasabah)}
                        className="p-2 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-colors"
                        title="Lihat Detail"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => onAction(nasabah)}
                        className="p-2 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 rounded-lg transition-colors"
                        title="Aksi"
                      >
                        <FileText className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => handleWhatsApp(nasabah.telepon, nasabah.nama)}
                        className="p-2 hover:bg-green-50 dark:hover:bg-green-900/20 rounded-lg transition-colors"
                        style={{ color: '#25D366' }}
                        title="Hubungi via WhatsApp"
                      >
                        <Phone className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile Card View */}
      <div className="mobile-cards block md:hidden divide-y divide-slate-200 dark:divide-slate-700">
        {data.map((nasabah, index) => {
          const rawStatus = nasabah.status_kontak || nasabah.statusKontak || '';
          const priorityBadge = getPriorityBadge(nasabah.prioritas);
          const statusBadge = getStatusBadge(rawStatus);
          const lastContactDate = nasabah.updated_at || nasabah.created_at;
          const uniqueKey = nasabah.id ? `${nasabah.id}-${index}` : `mobile-row-${index}`;
          
          const statusLower = rawStatus.toLowerCase();
          const shouldShowDate = statusLower.includes('contacted') && !statusLower.includes('not') || statusLower.includes('follow');

          return (
            // [UPDATE] Mobile Card Background
            <div key={uniqueKey} className="p-4 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors bg-white dark:bg-slate-800">
              <div className="flex items-start gap-3 mb-3">
                <div className="w-8 h-8 flex items-center justify-center bg-slate-100 dark:bg-slate-700 rounded-full text-xs font-bold text-slate-600 dark:text-slate-300 shrink-0">
                    {startIndex + index + 1}
                </div>
                <div className="w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0" style={{ background: '#184b86' }}>
                  <span className="text-base font-semibold text-white">{(nasabah.nama || '?').charAt(0)}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-slate-900 dark:text-white text-base mb-1 truncate">{nasabah.nama}</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mb-2 truncate">{nasabah.domisili}</p>
                  
                  {/* Tampilkan Nomor Telepon di Mobile */}
                  <div className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300 mb-2">
                    <Phone className="w-3 h-3 text-slate-400" />
                    {formatPhoneNumber(nasabah.telepon)}
                  </div>

                  <div className="flex flex-wrap gap-2 mb-2">
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-semibold border ${priorityBadge.class}`}>
                      {priorityBadge.label}
                    </span>
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-semibold border ${statusBadge.class}`}>
                      {statusBadge.label}
                    </span>
                  </div>
                  
                  {shouldShowDate && (
                    <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      Terakhir kontak: {formatDate(lastContactDate)}
                    </div>
                  )}
                </div>
              </div>
              
              <div className="flex gap-2 mt-4">
                <button 
                  onClick={() => onViewDetail(nasabah)}
                  className="flex-1 flex items-center justify-center gap-2 px-3 py-2 text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 rounded-lg transition-colors text-sm font-medium"
                >
                  <Eye className="w-4 h-4" />
                  Detail
                </button>
                <button 
                  onClick={() => onAction(nasabah)}
                  className="flex-1 flex items-center justify-center gap-2 px-3 py-2 text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/20 hover:bg-emerald-100 rounded-lg transition-colors text-sm font-medium"
                >
                  <FileText className="w-4 h-4" />
                  Aksi
                </button>
                <button 
                  onClick={() => handleWhatsApp(nasabah.telepon, nasabah.nama)}
                  className="flex items-center justify-center px-3 py-2 hover:bg-green-50 dark:hover:bg-green-900/20 rounded-lg transition-colors"
                  style={{ color: '#25D366' }}
                  title="Hubungi via WhatsApp"
                >
                  <Phone className="w-5 h-5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {data.length === 0 && (
        <div className="text-center py-16 text-slate-500 dark:text-slate-400">
          <User className="w-16 h-16 mx-auto mb-4 text-slate-300 dark:text-slate-600" />
          <p className="text-lg font-medium">Tidak ada leads yang ditemukan</p>
        </div>
      )}
    </div>
  );
};

export default NasabahList;