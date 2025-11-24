import React from 'react';
import { Eye, Phone, FileText, User, Clock } from 'lucide-react';

const NasabahList = ({ data, onViewDetail, onAction, startIndex = 0 }) => {
  
  const getPriorityBadge = (priority) => {
    const p = (priority || '').toLowerCase();
    switch (p) {
      case 'high':
        return { label: 'High', class: 'bg-rose-100 text-rose-700 border-rose-200' };
      case 'medium':
        return { label: 'Medium', class: 'bg-amber-100 text-amber-700 border-amber-200' };
      case 'low':
        return { label: 'Low', class: 'bg-emerald-100 text-emerald-700 border-emerald-200' };
      default:
        return { label: priority || '-', class: 'bg-slate-100 text-slate-700 border-slate-200' };
    }
  };

  const getStatusBadge = (status) => {
    const s = (status || '').toLowerCase();
    // Normalisasi status untuk badge
    if (s === 'contacted') {
      return { label: 'Contacted', class: 'bg-emerald-100 text-emerald-700 border-emerald-200' };
    } else if (s === 'follow-up' || s === 'follow_up') {
      return { label: 'Follow Up', class: 'bg-amber-100 text-amber-700 border-amber-200' };
    } else if (s === 'not-contacted' || s === 'not_contacted') {
      return { label: 'Not Contacted', class: 'bg-slate-100 text-slate-700 border-slate-200' };
    } else {
      return { label: status || 'New', class: 'bg-slate-100 text-slate-700 border-slate-200' };
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString('id-ID', {
      day: 'numeric', month: 'short', year: 'numeric'
    });
  };

  const formatPhoneForWhatsApp = (phone) => {
    // Hapus semua karakter non-digit
    let cleaned = phone.replace(/\D/g, '');
    
    // Jika dimulai dengan 0, ganti dengan 62
    if (cleaned.startsWith('0')) {
      cleaned = '62' + cleaned.substring(1);
    }
    // Jika belum ada kode negara, tambahkan 62
    else if (!cleaned.startsWith('62')) {
      cleaned = '62' + cleaned;
    }
    
    return cleaned;
  };

  const openWhatsApp = (nasabah) => {
    const formattedPhone = formatPhoneForWhatsApp(nasabah.telepon);
    const message = encodeURIComponent(
      `Selamat pagi/siang/sore Bapak/Ibu ${nasabah.nama},\n\n` +
      `Perkenalkan, saya dari Bank [Nama Bank]. Kami memiliki penawaran produk perbankan yang mungkin sesuai dengan kebutuhan Bapak/Ibu.\n\n` +
      `Apakah Bapak/Ibu berkenan jika saya menjelaskan lebih lanjut?\n\n` +
      `Terima kasih.`
    );
    
    const whatsappUrl = `https://wa.me/${formattedPhone}?text=${message}`;
    window.open(whatsappUrl, '_blank');
  };

  return (
    <div className="bg-white rounded-xl shadow-lg border border-slate-200 overflow-hidden">
      {/* Desktop Table View */}
      <div className="desktop-table hidden md:block overflow-x-auto">
        <table className="w-full">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              <th className="px-6 py-4 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider w-12">No</th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">Nama</th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">Telepon</th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">Pekerjaan</th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">Status</th>
              {/* Header Terakhir Kontak dikembalikan */}
              <th className="px-6 py-4 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">Terakhir Kontak</th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">Prioritas</th>
              <th className="px-6 py-4 text-center text-xs font-semibold text-slate-600 uppercase tracking-wider">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {data.map((nasabah, index) => {
              const rawStatus = nasabah.status_kontak || nasabah.statusKontak || '';
              const statusBadge = getStatusBadge(rawStatus);
              const priorityBadge = getPriorityBadge(nasabah.prioritas);
              const lastContactDate = nasabah.updated_at || nasabah.created_at;
              const uniqueKey = nasabah.id ? `${nasabah.id}-${index}` : `row-${index}`;

              // Logika Tampilan Tanggal:
              // Hanya tampilkan jika status mengandung 'contacted' atau 'follow'. 
              // Jika 'not-contacted' atau kosong, sembunyikan.
              const statusLower = rawStatus.toLowerCase();
              const shouldShowDate = statusLower.includes('contacted') && statusLower !== 'not-contacted' || statusLower.includes('follow');

              return (
                <tr key={uniqueKey} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4 text-sm text-slate-500">
                    {startIndex + index + 1}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full flex items-center justify-center" style={{ background: '#184b86' }}>
                        <span className="text-sm font-semibold text-white">{(nasabah.nama || '?').charAt(0)}</span>
                      </div>
                      <div>
                        <p className="font-semibold text-slate-900">{nasabah.nama}</p>
                        <p className="text-xs text-slate-500">{nasabah.domisili}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-700">{nasabah.telepon}</td>
                  <td className="px-6 py-4 text-sm text-slate-700">{nasabah.pekerjaan}</td>
                  
                  {/* Kolom Status (Bersih tanpa tanggal) */}
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold border ${statusBadge.class}`}>
                      {statusBadge.label}
                    </span>
                  </td>

                  {/* Kolom Terakhir Kontak (Logika Conditional) */}
                  <td className="px-6 py-4 text-sm text-slate-600">
                    {shouldShowDate ? (
                      <div className="flex items-center gap-2">
                        <Clock className="w-4 h-4 text-slate-400" />
                        {formatDate(lastContactDate)}
                      </div>
                    ) : (
                      <span className="text-slate-400 pl-2">-</span>
                    )}
                  </td>

                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold border ${priorityBadge.class}`}>
                      {priorityBadge.label}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex gap-2 justify-center">
                      <button 
                        onClick={() => onViewDetail(nasabah)}
                        className="p-2 text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                        title="Lihat Detail"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => onAction(nasabah)}
                        className="p-2 text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
                        title="Aksi"
                      >
                        <FileText className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => openWhatsApp(nasabah)}
                        className="p-2 hover:bg-blue-50 rounded-lg transition-colors"
                        style={{ color: '#184b86' }}
                        title="WhatsApp"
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
      <div className="mobile-cards block md:hidden divide-y divide-slate-200">
        {data.map((nasabah, index) => {
          const rawStatus = nasabah.status_kontak || nasabah.statusKontak || '';
          const priorityBadge = getPriorityBadge(nasabah.prioritas);
          const statusBadge = getStatusBadge(rawStatus);
          const lastContactDate = nasabah.updated_at || nasabah.created_at;
          const uniqueKey = nasabah.id ? `${nasabah.id}-${index}` : `mobile-row-${index}`;
          
          const statusLower = rawStatus.toLowerCase();
          const shouldShowDate = statusLower.includes('contacted') && statusLower !== 'not-contacted' || statusLower.includes('follow');
          
          return (
            <div key={uniqueKey} className="p-4 hover:bg-slate-50 transition-colors">
              <div className="flex items-start gap-3 mb-3">
                <div className="w-8 h-8 flex items-center justify-center bg-slate-100 rounded-full text-xs font-bold text-slate-600 shrink-0">
                    {startIndex + index + 1}
                </div>
                <div className="w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0" style={{ background: '#184b86' }}>
                  <span className="text-base font-semibold text-white">{(nasabah.nama || '?').charAt(0)}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-slate-900 text-base mb-1">{nasabah.nama}</h3>
                  <p className="text-xs text-slate-500 mb-2">{nasabah.domisili}</p>
                  <div className="flex flex-wrap gap-2 mb-2">
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-semibold border ${priorityBadge.class}`}>
                      {priorityBadge.label}
                    </span>
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-semibold border ${statusBadge.class}`}>
                      {statusBadge.label}
                    </span>
                  </div>
                  {/* Info Terakhir Kontak di Mobile - Hanya jika valid */}
                  {shouldShowDate && (
                    <div className="text-xs text-slate-500 flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      Terakhir kontak: {formatDate(lastContactDate)}
                    </div>
                  )}
                </div>
              </div>
              
              <div className="flex gap-2 mt-4">
                <button 
                  onClick={() => onViewDetail(nasabah)}
                  className="flex-1 flex items-center justify-center gap-2 px-3 py-2 text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors text-sm font-medium"
                >
                  <Eye className="w-4 h-4" />
                  Detail
                </button>
                <button 
                  onClick={() => onAction(nasabah)}
                  className="flex-1 flex items-center justify-center gap-2 px-3 py-2 text-emerald-600 bg-emerald-50 hover:bg-emerald-100 rounded-lg transition-colors text-sm font-medium"
                >
                  <FileText className="w-4 h-4" />
                  Aksi
                </button>
                <button 
                  onClick={() => openWhatsApp(nasabah)}
                  className="flex items-center justify-center px-3 py-2 hover:bg-blue-50 rounded-lg transition-colors"
                  style={{ color: '#184b86' }}
                  title="WhatsApp"
                >
                  <Phone className="w-5 h-5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {data.length === 0 && (
        <div className="text-center py-16 text-slate-500">
          <User className="w-16 h-16 mx-auto mb-4 text-slate-300" />
          <p className="text-lg font-medium">Tidak ada leads yang ditemukan</p>
        </div>
      )}
    </div>
  );
};

export default NasabahList;