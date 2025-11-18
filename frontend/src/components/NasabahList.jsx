import React from 'react';
import { Phone, FileText, Eye, Clock, Briefcase, MessageCircle } from 'lucide-react';

const NasabahList = ({ data, onViewDetail, onAction, variant = 'default' }) => {
  
  // --- Helpers Badge ---
  const getPriorityBadge = (priority) => {
    switch (priority) {
      case 'high': return { label: 'High', class: 'bg-rose-100 text-rose-700 border-rose-200' };
      case 'medium': return { label: 'Medium', class: 'bg-amber-100 text-amber-700 border-amber-200' };
      case 'low': return { label: 'Low', class: 'bg-emerald-100 text-emerald-700 border-emerald-200' };
      default: return { label: priority, class: 'bg-slate-100 text-slate-700 border-slate-200' };
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'contacted': return { label: 'Contacted', class: 'bg-emerald-100 text-emerald-700 border-emerald-200' };
      case 'follow-up': return { label: 'Follow Up', class: 'bg-amber-100 text-amber-700 border-amber-200' };
      case 'not-contacted': return { label: 'Not Contacted', class: 'bg-slate-100 text-slate-700 border-slate-200' };
      default: return { label: status, class: 'bg-slate-100 text-slate-700 border-slate-200' };
    }
  };

  // --- Logic WhatsApp ---
  const handleWhatsApp = (nasabah) => {
    if (!nasabah?.telepon) return;
    let formattedNumber = nasabah.telepon.toString().replace(/\D/g, '');
    
    if (formattedNumber.startsWith('0')) {
      formattedNumber = '62' + formattedNumber.slice(1);
    } else if (formattedNumber.startsWith('8')) {
      formattedNumber = '62' + formattedNumber;
    }

    const message = `Halo Bapak/Ibu ${nasabah.nama}, perkenalkan saya dari Tim Sales. Apakah ada waktu sebentar untuk berdiskusi mengenai penawaran kami?`;
    window.open(`https://wa.me/${formattedNumber}?text=${encodeURIComponent(message)}`, '_blank');
  };

  // Jika data kosong
  if (!data || data.length === 0) {
    return (
      <div className="text-center py-16 text-slate-500 bg-white rounded-xl border border-slate-200">
        <p className="text-lg font-medium">Tidak ada data nasabah</p>
        <p className="text-sm mt-1">Coba ubah filter atau kata kunci pencarian</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-lg border border-slate-200 overflow-hidden">
      {/* --- Desktop View --- */}
      <div className="desktop-table hidden md:block overflow-x-auto">
        <table className="w-full">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              <th className="px-6 py-4 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">Nama</th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">Telepon</th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">Pekerjaan</th>
              {/* REVISI: Status SELALU muncul */}
              <th className="px-6 py-4 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">Status</th>
              {/* REVISI: Jika dashboard, tampilkan kolom ekstra untuk tanggal */}
              {variant === 'dashboard' && (
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">Terakhir Kontak</th>
              )}
              <th className="px-6 py-4 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">Prioritas</th>
              <th className="px-6 py-4 text-center text-xs font-semibold text-slate-600 uppercase tracking-wider">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {data.map((nasabah) => {
              const priorityBadge = getPriorityBadge(nasabah.prioritas);
              const statusBadge = getStatusBadge(nasabah.statusKontak);
              const lastContact = nasabah.riwayatKontak?.length > 0 
                ? nasabah.riwayatKontak[nasabah.riwayatKontak.length - 1].tanggal 
                : '-';

              return (
                <tr key={nasabah.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full flex items-center justify-center bg-[#184b86] text-white font-semibold text-sm">
                        {nasabah.nama.charAt(0)}
                      </div>
                      <div>
                        <p className="font-semibold text-slate-900">{nasabah.nama}</p>
                        <p className="text-xs text-slate-500">{nasabah.domisili}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-700">{nasabah.telepon}</td>
                  <td className="px-6 py-4 text-sm text-slate-700">{nasabah.pekerjaan}</td>
                  
                  {/* Status Badge*/}
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold border ${statusBadge.class}`}>
                      {statusBadge.label}
                    </span>
                  </td>

                  {/* Kolom Tanggal */}
                  {variant === 'dashboard' && (
                    <td className="px-6 py-4">
                       <div className="flex items-center gap-2 text-slate-600 text-sm">
                        <Clock className="w-4 h-4" /> {lastContact}
                      </div>
                    </td>
                  )}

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
                      
                      {/* Tombol Telepon Biasa */}
                      <button 
                        onClick={() => window.open(`tel:${nasabah.telepon}`)} 
                        className="p-2 text-[#184b86] hover:bg-blue-50 rounded-lg transition-colors" 
                        title="Telepon Biasa"
                      >
                        <Phone className="w-4 h-4" />
                      </button>
                      
                      {/* Tombol WhatsApp*/}
                      <button 
                        onClick={() => handleWhatsApp(nasabah)} 
                        className="p-2 text-[#25D366] hover:bg-green-50 rounded-lg transition-colors" 
                        title="WhatsApp"
                      >
                        <MessageCircle className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* --- Mobile View --- */}
      <div className="mobile-cards block md:hidden divide-y divide-slate-200">
        {data.map((nasabah) => {
          const priorityBadge = getPriorityBadge(nasabah.prioritas);
          const statusBadge = getStatusBadge(nasabah.statusKontak);

          return (
            <div key={nasabah.id} className="p-4 hover:bg-slate-50 transition-colors">
              <div className="flex items-start gap-3 mb-3">
                <div className="w-12 h-12 rounded-full flex items-center justify-center shrink-0 bg-[#184b86] text-white font-semibold text-base">
                  {nasabah.nama.charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-slate-900 text-base mb-1">{nasabah.nama}</h3>
                  <p className="text-xs text-slate-500 mb-2">{nasabah.domisili}</p>
                  <div className="flex flex-wrap gap-2">
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-semibold border ${priorityBadge.class}`}>
                      {priorityBadge.label}
                    </span>
                    {/* Status juga selalu muncul di mobile */}
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-semibold border ${statusBadge.class}`}>
                      {statusBadge.label}
                    </span>
                  </div>
                </div>
              </div>

              <div className="space-y-2 mb-3 text-sm">
                <div className="flex items-center gap-2 text-slate-700">
                  <Phone className="w-4 h-4 text-slate-400" /> {nasabah.telepon}
                </div>
                <div className="flex items-center gap-2 text-slate-700">
                  <Briefcase className="w-4 h-4 text-slate-400" /> {nasabah.pekerjaan}
                </div>
              </div>

              <div className="flex gap-2">
                <button 
                  onClick={() => onViewDetail(nasabah)} 
                  className="flex-1 flex items-center justify-center gap-2 px-3 py-2 text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors text-sm font-medium"
                >
                  <Eye className="w-4 h-4" /> Detail
                </button>
                <button 
                  onClick={() => onAction(nasabah)} 
                  className="flex-1 flex items-center justify-center gap-2 px-3 py-2 text-emerald-600 bg-emerald-50 hover:bg-emerald-100 rounded-lg transition-colors text-sm font-medium"
                >
                  <FileText className="w-4 h-4" /> Aksi
                </button>
                
                {/* Tombol Telepon Biasa */}
                <button 
                  onClick={() => window.open(`tel:${nasabah.telepon}`)} 
                  className="px-3 py-2 text-[#184b86] bg-white border border-slate-200 hover:bg-blue-50 rounded-lg transition-colors"
                >
                  <Phone className="w-5 h-5" />
                </button>
                
                {/* Tombol WhatsApp (Icon Phone Hijau) */}
                <button 
                  onClick={() => handleWhatsApp(nasabah)} 
                  className="px-3 py-2 text-[#25D366] bg-white border border-slate-200 hover:bg-green-50 rounded-lg transition-colors"
                >
                  <MessageCircle className="w-5 h-5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default NasabahList;