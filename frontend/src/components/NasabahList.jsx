import React from 'react';
import { Eye, Phone, FileText, User, Clock, MessageCircle, MapPin } from 'lucide-react';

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

  const formatPhoneNumber = (phone) => {
    if (!phone) return '-';
    let cleaned = phone.toString().replace(/\D/g, ''); 

    if (cleaned.startsWith('0')) {
      cleaned = '62' + cleaned.slice(1);
    } else if (cleaned.startsWith('8')) {
      cleaned = '62' + cleaned;
    }

    return `+${cleaned.replace(/(\d{2})(\d{3,4})(\d{4})(\d{3,})?/, '$1 $2 $3 $4').trim()}`;
  };

  const handleWhatsApp = (telepon, nama) => {
    let cleaned = telepon.toString().replace(/\D/g, '');
    if (cleaned.startsWith('0')) cleaned = '62' + cleaned.slice(1);
    else if (cleaned.startsWith('8')) cleaned = '62' + cleaned;
    const message = `Halo Bpk/Ibu ${nama}, saya dari Tim LeadsUp. Kami memiliki penawaran produk perbankan yang mungkin sesuai dengan kebutuhan Bapak/Ibu. Apakah berkenan jika saya menjelaskan lebih lanjut? Terima kasih.`;
    const url = `https://wa.me/${cleaned}?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank');
  };

  return (
    <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg border border-slate-200 dark:border-slate-700 overflow-hidden transition-colors">
      
      {/* Desktop Table View */}
      <div className="desktop-table hidden md:block overflow-x-auto">
        <table className="w-full">
          <thead className="bg-slate-50 dark:bg-slate-700/50 border-b border-slate-200 dark:border-slate-700">
            <tr>
              <th className="px-4 py-4 text-left text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wider w-10 whitespace-nowrap">No</th>
              {/* [UPDATE] Header Nama & Kontak digabung, Telepon dihapus */}
              <th className="px-4 py-4 text-left text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wider whitespace-nowrap">Nama & Kontak</th>
              <th className="px-4 py-4 text-left text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wider whitespace-nowrap">Pekerjaan</th>
              <th className="px-4 py-4 text-left text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wider whitespace-nowrap">Status</th>
              <th className="px-4 py-4 text-left text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wider whitespace-nowrap">Terakhir Kontak</th>
              <th className="px-4 py-4 text-left text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wider whitespace-nowrap">Prioritas</th>
              <th className="px-4 py-4 text-center text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wider whitespace-nowrap">Aksi</th>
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
                <tr key={uniqueKey} className="hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors">
                  <td className="px-4 py-4 text-sm text-slate-500 dark:text-slate-400 whitespace-nowrap align-top">
                    {startIndex + index + 1}
                  </td>
                  
                  {/* [UPDATE] Kolom Nama: Tanpa Avatar, Telepon di bawah Nama */}
                  <td className="px-4 py-4 whitespace-nowrap align-top">
                    <div className="flex flex-col">
                        <p className="font-semibold text-slate-900 dark:text-white text-base truncate max-w-[200px]" title={nasabah.nama}>
                            {nasabah.nama}
                        </p>
                        <div className="flex flex-col gap-0.5 mt-1">
                            <div className="flex items-center gap-1.5 text-sm text-slate-600 dark:text-slate-300">
                                <Phone className="w-3.5 h-3.5 text-slate-400" />
                                <span className="font-mono">{formatPhoneNumber(nasabah.telepon)}</span>
                            </div>
                            <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                                <MapPin className="w-3 h-3 text-slate-400" />
                                <span className="truncate max-w-[180px]" title={nasabah.domisili}>{nasabah.domisili}</span>
                            </div>
                        </div>
                    </div>
                  </td>
                  
                  {/* [UPDATE] Pekerjaan */}
                  <td className="px-4 py-4 text-sm text-slate-700 dark:text-slate-300 whitespace-nowrap align-top max-w-[150px] truncate" title={nasabah.pekerjaan}>
                      {nasabah.pekerjaan}
                  </td>
                  
                  <td className="px-4 py-4 whitespace-nowrap align-top">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${statusBadge.class}`}>
                      {statusBadge.label}
                    </span>
                  </td>

                  <td className="px-4 py-4 text-sm text-slate-600 dark:text-slate-400 whitespace-nowrap align-top">
                    {shouldShowDate ? (
                      <div className="flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500" />
                        {formatDate(lastContactDate)}
                      </div>
                    ) : (
                      <span className="text-slate-400 dark:text-slate-600 pl-2">-</span>
                    )}
                  </td>

                  <td className="px-4 py-4 whitespace-nowrap align-top">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${priorityBadge.class}`}>
                      {priorityBadge.label}
                    </span>
                  </td>
                  
                  <td className="px-4 py-4 whitespace-nowrap align-top">
                    <div className="flex gap-2 justify-center">
                      <button 
                        onClick={() => onViewDetail(nasabah)}
                        className="p-1.5 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-colors"
                        title="Lihat Detail"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => onAction(nasabah)}
                        className="p-1.5 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 rounded-lg transition-colors"
                        title="Aksi"
                      >
                        <FileText className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => handleWhatsApp(nasabah.telepon, nasabah.nama)}
                        className="p-1.5 hover:bg-green-50 dark:hover:bg-green-900/20 rounded-lg transition-colors"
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
            <div key={uniqueKey} className="p-4 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors bg-white dark:bg-slate-800">
              <div className="flex items-start gap-3 mb-3">
                {/* Indikator Nomor (Tanpa Avatar) */}
                <div className="w-6 h-6 flex items-center justify-center bg-slate-100 dark:bg-slate-700 rounded-full text-xs font-bold text-slate-600 dark:text-slate-300 shrink-0 mt-1">
                    {startIndex + index + 1}
                </div>
                
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-start mb-1">
                     <h3 className="font-semibold text-slate-900 dark:text-white text-base truncate pr-2">{nasabah.nama}</h3>
                     {/* Badge Prioritas di pojok kanan atas mobile */}
                     <span className={`shrink-0 inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold border ${priorityBadge.class}`}>
                      {priorityBadge.label}
                    </span>
                  </div>

                  {/* Info Kontak & Domisili Mobile */}
                  <div className="flex flex-col gap-1 mb-2">
                     <div className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
                        <Phone className="w-3.5 h-3.5 text-slate-400" />
                        <span className="font-mono">{formatPhoneNumber(nasabah.telepon)}</span>
                     </div>
                     <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                        <MapPin className="w-3.5 h-3.5 text-slate-400" />
                        <span className="truncate">{nasabah.domisili}</span>
                     </div>
                  </div>

                  <div className="flex items-center justify-between mt-2">
                    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border ${statusBadge.class}`}>
                      {statusBadge.label}
                    </span>
                    
                    {shouldShowDate && (
                        <span className="text-[10px] text-slate-400 dark:text-slate-500 flex items-center gap-1">
                        <Clock className="w-3 h-3" /> {formatDate(lastContactDate)}
                        </span>
                    )}
                  </div>
                </div>
              </div>
              
              {/* Tombol Aksi Mobile */}
              <div className="flex gap-2 mt-3 pt-3 border-t border-slate-100 dark:border-slate-700">
                <button 
                  onClick={() => onViewDetail(nasabah)}
                  className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-700/50 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-colors text-sm font-medium"
                >
                  <Eye className="w-4 h-4" /> Detail
                </button>
                <button 
                  onClick={() => onAction(nasabah)}
                  className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/10 hover:bg-emerald-100 rounded-lg transition-colors text-sm font-medium"
                >
                  <FileText className="w-4 h-4" /> Aksi
                </button>
                <button 
                  onClick={() => handleWhatsApp(nasabah.telepon, nasabah.nama)}
                  className="flex items-center justify-center px-3 py-2 bg-green-50 dark:bg-green-900/10 hover:bg-green-100 rounded-lg transition-colors"
                  style={{ color: '#25D366' }}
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