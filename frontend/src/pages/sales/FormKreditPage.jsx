import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Save, FileText, Loader2 } from 'lucide-react';
import { Helmet } from 'react-helmet-async';

import leadService from '../../services/leadService';
import Toast from '../../components/Toast';

const FormKreditPage = () => {
  const { nasabahId } = useParams();
  const navigate = useNavigate();
  
  const [isLoading, setIsLoading] = useState(!!nasabahId);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showToast, setShowToast] = useState(false);

  const [formData, setFormData] = useState({
    namaNasabah: '',
    telepon: '',
    jenisKredit: '',
    jumlahPengajuan: '',
    tenor: '',
    tujuanKredit: '',
    penghasilanBulanan: '',
    catatan: ''
  });

  useEffect(() => {
    if (nasabahId) {
      const fetchLeadData = async () => {
        try {
          const data = await leadService.getLeadById(nasabahId);
          setFormData(prev => ({
            ...prev,
            namaNasabah: data.nama || '',
            telepon: data.telepon || '',
          }));
        } catch (error) {
          console.error("Gagal mengambil data nasabah:", error);
          alert("Gagal memuat data nasabah.");
        } finally {
          setIsLoading(false);
        }
      };
      fetchLeadData();
    }
  }, [nasabahId]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
        const payload = {
            lead_id: nasabahId || null,
            nama_nasabah: formData.namaNasabah,
            telepon: formData.telepon,
            jenis_kredit: formData.jenisKredit,
            jumlah_pengajuan: parseFloat(formData.jumlahPengajuan),
            tenor: parseInt(formData.tenor),
            tujuan_kredit: formData.tujuanKredit,
            penghasilan_bulanan: parseFloat(formData.penghasilanBulanan),
            catatan: formData.catatan
        };

        await leadService.submitCredit(payload);
        
        setShowToast(true);
        setTimeout(() => {
             navigate('/nasabah');
        }, 1500);
    } catch (error) {
        console.error("Gagal submit kredit:", error);
        alert("Gagal menyimpan pengajuan kredit: " + (error.response?.data?.message || error.message));
        setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-900">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    // [UPDATE] Background Dark Mode
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800 transition-colors duration-300">
      <Helmet>
        <title>Form Pengajuan Kredit | Bank Portal</title>  
      </Helmet>
      <div className="responsive-container p-3 sm:p-6 max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-4 sm:mb-6 pb-3 sm:pb-4 border-b border-slate-200 dark:border-slate-700">
          <button 
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-gray-600 dark:text-slate-400 hover:text-gray-800 dark:hover:text-slate-200 mb-3 sm:mb-4 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="text-sm sm:text-base">Kembali</span>
          </button>
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="bg-green-100 dark:bg-green-900/30 p-2 sm:p-3 rounded-lg shrink-0">
              <FileText className="w-5 h-5 sm:w-6 sm:h-6 text-green-600 dark:text-green-400" />
            </div>
            <div className="min-w-0">
              {/* [UPDATE] Warna Judul */}
              <h1 className="text-xl sm:text-2xl font-bold text-[#184b86] dark:text-white">Form Pengajuan Kredit</h1>
              <p className="text-xs sm:text-sm text-gray-600 dark:text-slate-400">Isi formulir pengajuan kredit untuk nasabah</p>
            </div>
          </div>
        </div>

        {/* Form */}
        <div className="max-w-3xl mx-auto">
          {/* [UPDATE] Card Background & Border */}
          <form onSubmit={handleSubmit} className="bg-white dark:bg-slate-800 rounded-lg shadow border border-gray-200 dark:border-slate-700 p-4 sm:p-6 transition-colors">
          <div className="space-y-5 sm:space-y-6">
            {/* Data Nasabah */}
            <div>
              <h2 className="text-base sm:text-lg font-semibold text-gray-800 dark:text-white mb-3 sm:mb-4">Data Nasabah</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-2">
                    Nama Nasabah <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="namaNasabah"
                    value={formData.namaNasabah}
                    onChange={handleChange}
                    required
                    readOnly={!!nasabahId} 
                    // [UPDATE] Input Style Dark Mode + ReadOnly state
                    className={`w-full px-3 sm:px-4 py-2 sm:py-2.5 text-sm sm:text-base border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-slate-900 dark:text-white ${nasabahId ? 'bg-gray-50 dark:bg-slate-700 cursor-not-allowed' : 'bg-white dark:bg-slate-900'}`}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-2">
                    Telepon <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="tel"
                    name="telepon"
                    value={formData.telepon}
                    onChange={handleChange}
                    required
                    readOnly={!!nasabahId}
                    className={`w-full px-3 sm:px-4 py-2 sm:py-2.5 text-sm sm:text-base border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-slate-900 dark:text-white ${nasabahId ? 'bg-gray-50 dark:bg-slate-700 cursor-not-allowed' : 'bg-white dark:bg-slate-900'}`}
                  />
                </div>
              </div>
            </div>

            {/* Detail Kredit */}
            <div>
              <h2 className="text-base sm:text-lg font-semibold text-gray-800 dark:text-white mb-3 sm:mb-4">Detail Kredit</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-2">
                    Jenis Kredit <span className="text-red-500">*</span>
                  </label>
                  <select
                    name="jenisKredit"
                    value={formData.jenisKredit}
                    onChange={handleChange}
                    required
                    className="w-full px-3 sm:px-4 py-2 sm:py-2.5 text-sm sm:text-base border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                  >
                    <option value="">Pilih Jenis Kredit</option>
                    <option value="KPR">Kredit Pemilikan Rumah (KPR)</option>
                    <option value="KKB">Kredit Kendaraan Bermotor (KKB)</option>
                    <option value="Multiguna">Kredit Multiguna</option>
                    <option value="Modal Usaha">Kredit Modal Usaha</option>
                    <option value="Investasi">Kredit Investasi</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-2">
                    Jumlah Pengajuan (Rp) <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    name="jumlahPengajuan"
                    value={formData.jumlahPengajuan}
                    onChange={handleChange}
                    required
                    placeholder="Contoh: 100000000"
                    className="w-full px-3 sm:px-4 py-2 sm:py-2.5 text-sm sm:text-base border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-slate-900 text-slate-900 dark:text-white placeholder-slate-400"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-2">
                    Tenor (Bulan) <span className="text-red-500">*</span>
                  </label>
                  <select
                    name="tenor"
                    value={formData.tenor}
                    onChange={handleChange}
                    required
                    className="w-full px-3 sm:px-4 py-2 sm:py-2.5 text-sm sm:text-base border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                  >
                    <option value="">Pilih Tenor</option>
                    <option value="12">12 Bulan</option>
                    <option value="24">24 Bulan</option>
                    <option value="36">36 Bulan</option>
                    <option value="48">48 Bulan</option>
                    <option value="60">60 Bulan</option>
                    <option value="120">120 Bulan</option>
                    <option value="180">180 Bulan</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-2">
                    Penghasilan Bulanan (Rp) <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    name="penghasilanBulanan"
                    value={formData.penghasilanBulanan}
                    onChange={handleChange}
                    required
                    placeholder="Contoh: 15000000"
                    className="w-full px-3 sm:px-4 py-2 sm:py-2.5 text-sm sm:text-base border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-slate-900 text-slate-900 dark:text-white placeholder-slate-400"
                  />
                </div>
              </div>
            </div>

            {/* Tujuan Kredit */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-2">
                Tujuan Kredit <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="tujuanKredit"
                value={formData.tujuanKredit}
                onChange={handleChange}
                required
                placeholder="Contoh: Pembelian rumah, renovasi, modal usaha, dll"
                className="w-full px-3 sm:px-4 py-2 sm:py-2.5 text-sm sm:text-base border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-slate-900 text-slate-900 dark:text-white placeholder-slate-400"
              />
            </div>

            {/* Catatan */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-2">
                Catatan Tambahan
              </label>
              <textarea
                name="catatan"
                value={formData.catatan}
                onChange={handleChange}
                rows={4}
                placeholder="Catatan atau informasi tambahan..."
                className="w-full px-3 sm:px-4 py-2 sm:py-2.5 text-sm sm:text-base border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none bg-white dark:bg-slate-900 text-slate-900 dark:text-white placeholder-slate-400"
              />
            </div>

            {/* Submit Button */}
            <div className="flex flex-col sm:flex-row gap-2 sm:gap-3 pt-4">
              <button
                type="submit"
                className="flex items-center justify-center gap-2 px-6 py-2.5 sm:py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 dark:hover:bg-green-800 font-medium text-sm sm:text-base transition-colors"
                disabled={isSubmitting}
              >
                {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-4 h-4 sm:w-5 sm:h-5" />}
                {isSubmitting ? 'Menyimpan...' : 'Simpan Pengajuan'}
              </button>
              <button
                type="button"
                onClick={() => navigate(-1)}
                disabled={isSubmitting}
                className="px-6 py-2.5 sm:py-3 bg-gray-200 text-gray-700 dark:bg-slate-700 dark:text-slate-300 rounded-lg hover:bg-gray-300 dark:hover:bg-slate-600 font-medium text-sm sm:text-base transition-colors"
              >
                Batal
              </button>
            </div>
          </div>
        </form>
        </div>

        <Toast 
          message="Pengajuan kredit berhasil dikirim!"
          isVisible={showToast}
          onClose={() => setShowToast(false)}
          duration={2000}
        />
      </div>
    </div>
  );
};

export default FormKreditPage;