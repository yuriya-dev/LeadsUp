import React, { useState } from 'react';
import { Send, MessageCircle, Users, Loader2, LayoutTemplate, History } from 'lucide-react';
import { Helmet } from 'react-helmet-async';
import api from '../../services/api';
import Toast from '../../components/Toast';

const BroadcastPage = () => {
  const [formData, setFormData] = useState({
    title: '',
    message: 'Halo {nama}, kami dari Bank Portal memiliki penawaran khusus untuk Anda.',
    target_priority: 'all'
  });
  const [isLoading, setIsLoading] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [isError, setIsError] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const response = await api.post('/admin/broadcast', formData);
      setToastMessage(response.data.message || 'Broadcast berhasil dijadwalkan!');
      setIsError(false);
      setShowToast(true);
      setFormData(prev => ({ ...prev, title: '' })); 
    } catch (error) {
      console.error("Broadcast Error:", error);
      const errMsg = error.response?.data?.message || 'Gagal mengirim broadcast';
      setToastMessage(errMsg);
      setIsError(true);
      setShowToast(true);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800 transition-colors duration-300">
      <Helmet><title>WhatsApp Broadcast | Bank Portal</title></Helmet>
      
      <div className="responsive-container p-3 sm:p-6 max-w-7xl mx-auto">
        <div className="mb-4 sm:mb-8 pb-3 sm:pb-4 border-b border-slate-200 dark:border-slate-700">
          <h1 className="text-xl sm:text-2xl md:text-3xl font-bold mb-2 text-center sm:text-left text-[#184b86] dark:text-white transition-colors">WhatsApp Broadcast</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Kirim pesan massal otomatis ke nasabah</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Form Kirim */}
          <div className="lg:col-span-2 bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 p-6 transition-colors">
            <div className="flex items-center gap-2 mb-6 pb-4 border-b border-slate-100 dark:border-slate-700">
                <div className="p-2 bg-blue-50 dark:bg-blue-900/30 rounded-lg text-blue-600 dark:text-blue-400">
                    <LayoutTemplate className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-slate-800 dark:text-white">Buat Kampanye Baru</h3>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Nama Campaign</label>
                  <input 
                      type="text" 
                      required
                      value={formData.title}
                      onChange={e => setFormData({...formData, title: e.target.value})}
                      className="w-full px-4 py-2.5 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent placeholder-slate-400 transition-colors"
                      placeholder="Contoh: Promo Awal Tahun"
                  />
              </div>

              <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Target Audience</label>
                  <div className="relative">
                      <Users className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
                      <select 
                          value={formData.target_priority}
                          onChange={e => setFormData({...formData, target_priority: e.target.value})}
                          className="w-full pl-10 pr-4 py-2.5 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                      >
                          <option value="all">Semua Nasabah Aktif</option>
                          <option value="high">Prioritas High</option>
                          <option value="medium">Prioritas Medium</option>
                          <option value="low">Prioritas Low</option>
                      </select>
                  </div>
              </div>

              <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Pesan WhatsApp</label>
                  <div className="relative">
                      <textarea 
                          required
                          rows={6}
                          value={formData.message}
                          onChange={e => setFormData({...formData, message: e.target.value})}
                          className="w-full p-4 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-900 text-slate-900 dark:text-white resize-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                      />
                      <div className="absolute bottom-3 right-3 text-xs text-slate-400">
                          Gunakan <strong>{'{nama}'}</strong> untuk menyisipkan nama nasabah
                      </div>
                  </div>
              </div>

              <div className="pt-2">
                  <button 
                      type="submit" 
                      disabled={isLoading}
                      className="flex items-center justify-center gap-2 w-full py-3 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium transition-colors disabled:opacity-70 shadow-sm"
                  >
                      {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
                      {isLoading ? 'Sedang Mengirim...' : 'Kirim Broadcast Sekarang'}
                  </button>
              </div>
            </form>
          </div>

          {/* Preview & Info */}
          <div className="lg:col-span-1 space-y-6">
              {/* Preview Box */}
              <div className="bg-green-50 dark:bg-green-900/10 border border-green-200 dark:border-green-800/50 rounded-xl p-6 transition-colors">
                  <h3 className="font-bold text-green-800 dark:text-green-400 flex items-center gap-2 mb-4">
                      <MessageCircle className="w-5 h-5" /> Preview Pesan
                  </h3>
                  <div className="bg-white dark:bg-slate-950 p-4 rounded-lg shadow-sm border border-green-100 dark:border-slate-800 text-sm text-slate-700 dark:text-slate-300 whitespace-pre-line transition-colors relative">
                      {/* Chat Bubble Tail */}
                      <div className="absolute top-4 -left-2 w-3 h-3 bg-white dark:bg-slate-950 border-l border-b border-green-100 dark:border-slate-800 transform rotate-45"></div>
                      {formData.message.replace('{nama}', 'Budi Santoso')}
                  </div>
                  <p className="text-xs text-green-700 dark:text-green-500 mt-4 leading-relaxed">
                      *Sistem akan mengirimkan pesan ini secara otomatis ke nomor WhatsApp nasabah yang terdaftar sesuai filter yang dipilih.
                  </p>
              </div>

              {/* History Placeholder */}
              <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 p-6 transition-colors">
                  <h3 className="font-bold text-slate-800 dark:text-white flex items-center gap-2 mb-4">
                      <History className="w-5 h-5 text-slate-400" /> Riwayat Terakhir
                  </h3>
                  <div className="text-center py-6 text-slate-400 dark:text-slate-500 text-sm">
                      Belum ada riwayat campaign.
                  </div>
              </div>
          </div>
        </div>

        <Toast 
          message={toastMessage} 
          isVisible={showToast} 
          onClose={() => setShowToast(false)} 
        />
      </div>
    </div>
  );
};

export default BroadcastPage;