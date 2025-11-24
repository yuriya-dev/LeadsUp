import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Phone, FileText, User, Briefcase, TrendingUp, Calendar, MessageSquare, Building2, Archive, Trash2, Loader2 } from 'lucide-react';
import leadService from '../services/leadService'; // Import Service

const NasabahDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [catatan, setCatatan] = useState('');
  
  const [nasabahData, setNasabahData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isDeleted, setIsDeleted] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchDetail = async () => {
        setIsLoading(true);
        try {
            const data = await leadService.getLeadById(id);
            
            // Cek Soft Delete Logic
            const SOFT_DELETE_DAYS = 30;
            if (data.is_archived && data.archived_at) {
                const archiveDate = new Date(data.archived_at);
                const now = new Date();
                const diffTime = Math.abs(now - archiveDate);
                const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

                if (diffDays > SOFT_DELETE_DAYS) {
                    setIsDeleted(true);
                }
            }
            setNasabahData(data);
        } catch (err) {
            console.error("Error fetch detail:", err);
            setError("Lead tidak ditemukan atau terjadi kesalahan.");
        } finally {
            setIsLoading(false);
        }
    };

    if (id) {
        fetchDetail();
    }
  }, [id]);

  if (isLoading) {
    return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50">
            <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
        </div>
    );
  }

  if (error || !nasabahData || isDeleted) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-6 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-slate-200 rounded-full flex items-center justify-center mx-auto mb-4">
            {isDeleted ? <Trash2 className="w-8 h-8 text-slate-500" /> : <User className="w-8 h-8 text-slate-500" />}
          </div>
          <h3 className="text-xl font-bold text-slate-800 mb-2">
            {isDeleted ? 'Data Telah Dihapus' : 'Lead Tidak Ditemukan'}
          </h3>
          <p className="text-slate-500 mb-6">
            {isDeleted 
              ? 'Data ini telah diarsipkan terlalu lama dan dihapus otomatis.' 
              : 'Data lead yang Anda cari tidak tersedia.'}
          </p>
          <button 
            onClick={() => navigate('/nasabah')}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Kembali ke Daftar
          </button>
        </div>
      </div>
    );
  }

  // Helper untuk badge prioritas
  const getPriorityBadge = (priority) => {
    switch ((priority || '').toLowerCase()) {
      case 'high':
        return { label: 'High Priority', class: 'bg-rose-100 text-rose-700 border-rose-200' };
      case 'medium':
        return { label: 'Medium Priority', class: 'bg-amber-100 text-amber-700 border-amber-200' };
      case 'low':
        return { label: 'Low Priority', class: 'bg-emerald-100 text-emerald-700 border-emerald-200' };
      default:
        return { label: priority || '-', class: 'bg-slate-100 text-slate-700 border-slate-200' };
    }
  };

  const priorityBadge = getPriorityBadge(nasabahData.prioritas);

  // --- ACTIONS ---
  const handleSaveCatatan = () => {
    // TODO: Implementasi API untuk simpan catatan (misal update ke field catatan di tabel leads atau insert ke tabel interaksi)
    alert(`Catatan disimpan: ${catatan} (Simulasi)`);
    setCatatan('');
  };

  const handleArchive = async () => {
    const confirmArchive = window.confirm("Apakah Anda yakin ingin mengarsipkan lead ini? Data akan dihapus otomatis jika tidak diakses dalam 30 hari.");
    if (confirmArchive) {
      try {
          await leadService.archiveLead(nasabahData.id);
          alert('Lead berhasil diarsipkan.');
          navigate('/nasabah'); // Kembali ke daftar
      } catch (err) {
          alert('Gagal mengarsipkan lead.');
          console.error(err);
      }
    }
  };

  // Handle field snake_case dari DB
  const statusKontak = nasabahData.status_kontak || nasabahData.statusKontak || 'not-contacted';
  const sektorIndustri = nasabahData.sektor_industri || nasabahData.sektorIndustri;
  const statusPernikahan = nasabahData.status_pernikahan || nasabahData.statusPernikahan;
  const jenisKelamin = nasabahData.jenis_kelamin || nasabahData.jenisKelamin;
  const probabilitasML = nasabahData.probabilitas_ml || nasabahData.probabilitasML || 0;
  
  // Riwayat Kontak (Jika belum ada tabel relasi, pakai array kosong atau mock sementara)
  // Jika di DB Anda belum ada tabel 'contact_history', bagian ini akan kosong.
  const riwayatKontak = nasabahData.riwayatKontak || []; 
  const rekomendasiPercakapan = nasabahData.rekomendasiPercakapan || ["Tawarkan produk deposito berjangka", "Tanyakan kabar usaha"];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <div className="p-4 sm:p-6 max-w-7xl mx-auto">
        
        {/* Banner Arsip */}
        {nasabahData.is_archived && (
          <div className="mb-4 bg-orange-50 border border-orange-200 rounded-xl p-4 flex items-start gap-3">
            <Archive className="w-5 h-5 text-orange-600 mt-0.5" />
            <div>
              <h4 className="font-semibold text-orange-800">Lead Diarsipkan</h4>
              <p className="text-sm text-orange-700 mt-1">
                Data ini sedang dalam masa arsip sejak {new Date(nasabahData.archived_at).toLocaleDateString()}. 
                Akan dihapus otomatis jika tidak ada aktivitas tindak lanjut.
              </p>
            </div>
          </div>
        )}

        {/* Header */}
        <div className="mb-4 sm:mb-6">
          <button 
            onClick={() => navigate('/nasabah')}
            className="flex items-center gap-2 text-slate-600 hover:text-slate-900 mb-3 sm:mb-4 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="font-medium text-sm sm:text-base">Kembali</span>
          </button>
           
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 sm:p-6">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div className="flex items-center gap-3 sm:gap-4">
                <div className="w-12 h-12 sm:w-16 sm:h-16 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center shadow-lg shrink-0">
                  <span className="text-xl sm:text-2xl font-bold text-white">{(nasabahData.nama || '?').charAt(0)}</span>
                </div>
                <div className="min-w-0">
                  <h1 className="text-xl sm:text-2xl font-bold text-slate-800 truncate">{nasabahData.nama}</h1>
                  <p className="text-sm sm:text-base text-slate-600 truncate">{nasabahData.pekerjaan}</p>
                </div>
              </div>
              <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
                {/* Tombol Arsip */}
                {!nasabahData.is_archived && (
                  <button 
                    onClick={handleArchive}
                    className="flex items-center justify-center gap-2 px-4 sm:px-5 py-2 sm:py-2.5 bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200 font-medium shadow-sm transition-colors text-sm sm:text-base flex-1 sm:flex-none"
                    title="Arsipkan jika tidak tertarik"
                  >
                    <Archive className="w-4 h-4" />
                    Arsipkan
                  </button>
                )}

                <button 
                  onClick={() => window.open(`tel:${nasabahData.telepon}`)}
                  className="flex items-center justify-center gap-2 px-4 sm:px-5 py-2 sm:py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium shadow-sm transition-colors text-sm sm:text-base flex-1 sm:flex-none"
                >
                  <Phone className="w-4 h-4" />
                  Telepon
                </button>
                <button 
                  onClick={() => navigate(`/form-kredit/${nasabahData.id}`)}
                  className="flex items-center justify-center gap-2 px-4 sm:px-5 py-2 sm:py-2.5 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 font-medium shadow-sm transition-colors text-sm sm:text-base flex-1 sm:flex-none"
                >
                  <FileText className="w-4 h-4" />
                  Form Kredit
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-4 sm:space-y-6">
            {/* Informasi Umum */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 sm:p-6">
              <h2 className="text-base sm:text-lg font-bold text-slate-800 mb-4 sm:mb-5 flex items-center gap-2">
                <User className="w-4 h-4 sm:w-5 sm:h-5 text-blue-600" />
                Informasi Umum
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
                <div className="p-3 sm:p-4 bg-slate-50 rounded-lg">
                  <p className="text-xs text-slate-500 mb-1 uppercase tracking-wide">Nama Lengkap</p>
                  <p className="font-semibold text-sm sm:text-base text-slate-900 wrap-break-word">{nasabahData.nama}</p>
                </div>
                <div className="p-3 sm:p-4 bg-slate-50 rounded-lg">
                  <p className="text-xs text-slate-500 mb-1 uppercase tracking-wide">Nomor Telepon</p>
                  <p className="font-semibold text-sm sm:text-base text-slate-900 wrap-break-word">{nasabahData.telepon}</p>
                </div>
                <div className="p-3 sm:p-4 bg-slate-50 rounded-lg">
                  <p className="text-xs text-slate-500 mb-1 uppercase tracking-wide">Umur</p>
                  <p className="font-semibold text-sm sm:text-base text-slate-900">{nasabahData.umur} tahun</p>
                </div>
                <div className="p-3 sm:p-4 bg-slate-50 rounded-lg">
                  <p className="text-xs text-slate-500 mb-1 uppercase tracking-wide">Jenis Kelamin</p>
                  <p className="font-semibold text-sm sm:text-base text-slate-900">{jenisKelamin}</p>
                </div>
              </div>
            </div>

            {/* Informasi Pekerjaan */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 sm:p-6">
              <h2 className="text-base sm:text-lg font-bold text-slate-800 mb-4 sm:mb-5 flex items-center gap-2">
                <Briefcase className="w-4 h-4 sm:w-5 sm:h-5 text-blue-600" />
                Pekerjaan & Industri
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
                <div className="p-3 sm:p-4 bg-slate-50 rounded-lg">
                  <p className="text-xs text-slate-500 mb-1 uppercase tracking-wide">Pekerjaan</p>
                  <p className="font-semibold text-sm sm:text-base text-slate-900 wrap-break-word">{nasabahData.pekerjaan}</p>
                </div>
                <div className="p-3 sm:p-4 bg-slate-50 rounded-lg">
                  <p className="text-xs text-slate-500 mb-1 uppercase tracking-wide">Sektor Industri</p>
                  <p className="font-semibold text-sm sm:text-base text-slate-900 wrap-break-word">{sektorIndustri}</p>
                </div>
              </div>
            </div>

            {/* Informasi Penting */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 sm:p-6">
              <h2 className="text-base sm:text-lg font-bold text-slate-800 mb-4 sm:mb-5 flex items-center gap-2">
                <Building2 className="w-4 h-4 sm:w-5 sm:h-5 text-blue-600" />
                Informasi Penting
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
                <div className="p-3 sm:p-4 bg-slate-50 rounded-lg">
                  <p className="text-xs text-slate-500 mb-1 uppercase tracking-wide">Status Pernikahan</p>
                  <p className="font-semibold text-sm sm:text-base text-slate-900">{statusPernikahan}</p>
                </div>
                <div className="p-3 sm:p-4 bg-slate-50 rounded-lg">
                  <p className="text-xs text-slate-500 mb-1 uppercase tracking-wide">Domisili</p>
                  <p className="font-semibold text-sm sm:text-base text-slate-900 wrap-break-word">{nasabahData.domisili}</p>
                </div>
              </div>
            </div>

            {/* Riwayat Kontak */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 sm:p-6">
              <h2 className="text-base sm:text-lg font-bold text-slate-800 mb-4 sm:mb-5 flex items-center gap-2">
                <Calendar className="w-4 h-4 sm:w-5 sm:h-5 text-blue-600" />
                Riwayat Kontak
              </h2>
              {riwayatKontak.length > 0 ? (
                <div className="space-y-3 sm:space-y-4">
                  {riwayatKontak.map((kontak, index) => (
                    <div key={index} className="border-l-4 border-blue-500 pl-3 sm:pl-4 py-2.5 sm:py-3 bg-slate-50 rounded-r-lg">
                      <p className="text-xs text-slate-500 mb-1">{kontak.tanggal}</p>
                      <p className="font-medium text-sm sm:text-base text-slate-900 mb-2">{kontak.catatan}</p>
                      <span className={`inline-flex items-center px-2 sm:px-2.5 py-1 rounded-full text-xs font-semibold ${
                        kontak.hasil === 'Positif' ? 'bg-emerald-100 text-emerald-700' :
                        kontak.hasil === 'Negosiasi' ? 'bg-amber-100 text-amber-700' :
                        'bg-slate-100 text-slate-700'
                      }`}>
                        {kontak.hasil}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-slate-500 text-xs sm:text-sm">Belum ada riwayat kontak (Data dummy)</p>
              )}
            </div>

            {/* Input Catatan */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 sm:p-6">
              <h2 className="text-base sm:text-lg font-bold text-slate-800 mb-4 sm:mb-5 flex items-center gap-2">
                <MessageSquare className="w-4 h-4 sm:w-5 sm:h-5 text-blue-600" />
                Tambah Catatan Follow-Up
              </h2>
              <textarea
                value={catatan}
                onChange={(e) => setCatatan(e.target.value)}
                placeholder="Tulis catatan follow-up..."
                className="w-full px-3 sm:px-4 py-2.5 sm:py-3 text-sm sm:text-base border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                rows={4}
              />
              <button 
                onClick={handleSaveCatatan}
                className="mt-3 w-full sm:w-auto px-6 py-2.5 sm:py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium shadow-sm transition-colors text-sm sm:text-base"
              >
                Simpan Catatan
              </button>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-4 sm:space-y-6">
            {/* Prioritas ML */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 sm:p-6">
              <h2 className="text-base sm:text-lg font-bold text-slate-800 mb-4 sm:mb-5 flex items-center gap-2">
                <TrendingUp className="w-4 h-4 sm:w-5 sm:h-5 text-blue-600" />
                Prioritas ML
              </h2>
              <div className="text-center">
                <div className="inline-flex items-center justify-center w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 text-3xl sm:text-4xl font-bold text-white shadow-lg mb-3 sm:mb-4">
                  {probabilitasML}%
                </div>
                <span className={`inline-flex items-center px-3 sm:px-4 py-1.5 sm:py-2 rounded-full text-xs sm:text-sm font-semibold border ${priorityBadge.class}`}>
                  {priorityBadge.label}
                </span>
              </div>
            </div>

            {/* Status Kontak */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 sm:p-6">
              <h2 className="text-base sm:text-lg font-bold text-slate-800 mb-4 sm:mb-5">Status Kontak</h2>
              <div className="space-y-2 sm:space-y-3">
                <div className="flex items-center justify-between p-2.5 sm:p-3 bg-slate-50 rounded-lg">
                  <span className="text-xs sm:text-sm text-slate-600">Status</span>
                  <span className={`px-2 sm:px-3 py-1 rounded-full text-xs font-semibold ${
                    statusKontak === 'contacted' ? 'bg-emerald-100 text-emerald-700' :
                    statusKontak === 'follow-up' ? 'bg-amber-100 text-amber-700' :
                    'bg-slate-100 text-slate-700'
                  }`}>
                    {statusKontak === 'contacted' ? 'Contacted' :
                     statusKontak === 'follow-up' ? 'Follow Up' : 'Not Contacted'}
                  </span>
                </div>
                <div className="flex items-center justify-between p-2.5 sm:p-3 bg-slate-50 rounded-lg">
                  <span className="text-xs sm:text-sm text-slate-600">Saldo</span>
                  <span className="font-semibold text-sm sm:text-base text-slate-900">Rp {Number(nasabahData.saldo).toLocaleString('id-ID')}</span>
                </div>
              </div>
            </div>

            {/* Rekomendasi Percakapan */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 sm:p-6">
              <h2 className="text-base sm:text-lg font-bold text-slate-800 mb-4 sm:mb-5 flex items-center gap-2">
                <MessageSquare className="w-4 h-4 sm:w-5 sm:h-5 text-blue-600" />
                Rekomendasi
              </h2>
              <ul className="space-y-2 sm:space-y-3">
                {rekomendasiPercakapan.map((rekomendasi, index) => (
                  <li key={index} className="flex items-start gap-2 sm:gap-3 p-2.5 sm:p-3 bg-blue-50 rounded-lg">
                    <span className="shrink-0 w-5 h-5 sm:w-6 sm:h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-xs font-bold">
                      {index + 1}
                    </span>
                    <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">{rekomendasi}</p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NasabahDetailPage;