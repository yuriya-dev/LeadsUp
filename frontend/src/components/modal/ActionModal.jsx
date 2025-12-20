import React, { useState, useEffect } from "react";
import { X, Loader2 } from 'lucide-react';
import leadService from '../../services/leadService';

const ActionModal = ({ isOpen, onClose, nasabah, onSaveSuccess }) => {
  const [formData, setFormData] = useState({
    ketertarikan: '',
    statusKontak: 'not-contacted',
    alasanTidakTertarik: '',
    catatan: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen && nasabah) {
      setFormData({
        ketertarikan: nasabah.ketertarikan || '',
        statusKontak: nasabah.status_kontak || 'not-contacted', 
        alasanTidakTertarik: '', 
        catatan: nasabah.catatan || ''
      });
    }
  }, [isOpen, nasabah]);

  // Handle Escape Key
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && !isSubmitting) onClose();
    };

    if (isOpen) window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose, isSubmitting]);

  if (!isOpen || !nasabah) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
      ...(name === 'ketertarikan' && value !== 'tidak-tertarik' ? { alasanTidakTertarik: '' } : {})
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const payload = {
        status_kontak: formData.statusKontak,
        ketertarikan: formData.ketertarikan,
        catatan: formData.catatan,
        updated_at: new Date().toISOString()
      };
      
      // Only update contact tracking fields when status changes to contacted or follow-up
      if (formData.statusKontak === 'contacted' || formData.statusKontak === 'follow-up') {
        const now = new Date();
        payload.terakhir_kontak = now.toISOString().split('T')[0]; // YYYY-MM-DD format
        payload.jam_terakhir_kontak = now.toISOString().split('T')[1].split('.')[0]; // HH:MM:SS format
      }

      if (formData.ketertarikan === 'tidak-tertarik' && formData.alasanTidakTertarik) {
          payload.catatan = `[Alasan: ${formData.alasanTidakTertarik}] ${formData.catatan}`;
      }

      await leadService.updateLead(nasabah.id, payload);
      
      if (onSaveSuccess) onSaveSuccess();
      onClose();
    } catch (error) {
      console.error("Gagal update lead:", error);
      alert("Terjadi kesalahan saat menyimpan data.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div 
      className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-3 sm:p-4"
      onClick={!isSubmitting ? onClose : undefined}
    >
      {/* [UPDATE] Background Dark Mode */}
      <div 
        className="bg-white dark:bg-slate-800 rounded-xl shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto transition-colors"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 p-4 sm:p-6 flex items-center justify-between rounded-t-xl bg-[#184b86] shrink-0 z-10">
          <div className="min-w-0 flex-1">
            <h2 className="text-lg sm:text-xl font-bold text-white truncate">Aksi Lead</h2>
            <p className="text-xs sm:text-sm text-blue-100 mt-1 truncate">{nasabah?.nama}</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-white/20 rounded-lg transition-colors shrink-0 ml-2">
            <X className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 sm:p-6 space-y-4 sm:space-y-5">
          <div>
            <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">Ketertarikan <span className="text-red-500">*</span></label>
            <select 
              name="ketertarikan" 
              value={formData.ketertarikan} 
              onChange={handleChange} 
              required 
              className="w-full px-4 py-2.5 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
            >
              <option value="">Pilih Status</option>
              <option value="tertarik">Tertarik</option>
              <option value="tidak-tertarik">Tidak Tertarik</option>
              <option value="follow-up-later">Pikir-pikir Dulu</option>
            </select>
          </div>

          {formData.ketertarikan === 'tidak-tertarik' && (
            <div>
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">Alasan Tidak Tertarik</label>
              <select 
                name="alasanTidakTertarik" 
                value={formData.alasanTidakTertarik} 
                onChange={handleChange} 
                className="w-full px-4 py-2.5 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
              >
                <option value="">Pilih Alasan</option>
                <option value="tidak-butuh-produk">Tidak butuh produk</option>
                <option value="sedang-sibuk">Sedang sibuk / tidak sempat</option>
                <option value="tidak-percaya">Tidak percaya / butuh penjelasan ulang</option>
                <option value="dana-belum-tersedia">Dana belum tersedia</option>
                <option value="kontak-tidak-aktif">Kontak tidak aktif</option>
              </select>
            </div>
          )}

          <div>
            <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">Status Kontak <span className="text-red-500">*</span></label>
            <select 
              name="statusKontak" 
              value={formData.statusKontak} 
              onChange={handleChange} 
              required 
              className="w-full px-4 py-2.5 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
            >
              <option value="not-contacted">Not Contacted</option>
              <option value="contacted">Contacted</option>
              <option value="follow-up">Follow Up</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">Catatan <span className="text-red-500">*</span></label>
            <textarea 
              name="catatan" 
              value={formData.catatan} 
              onChange={handleChange} 
              required 
              rows={4} 
              placeholder="Tulis catatan interaksi dengan lead..." 
              className="w-full px-4 py-2.5 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 resize-none bg-white dark:bg-slate-900 text-slate-900 dark:text-white placeholder-slate-400" 
            />
          </div>

          <div className="flex flex-col sm:flex-row gap-2 sm:gap-3 pt-2">
            <button 
              type="submit" 
              disabled={isSubmitting} 
              className="flex-1 px-6 py-2.5 sm:py-3 text-white rounded-lg font-semibold transition-colors flex justify-center items-center disabled:opacity-70 bg-[#184b86] hover:bg-[#0f3a6b]"
            >
              {isSubmitting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : 'Simpan'}
            </button>
            <button 
              type="button" 
              disabled={isSubmitting} 
              onClick={onClose} 
              className="px-6 py-2.5 sm:py-3 bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-lg hover:bg-slate-300 dark:hover:bg-slate-600 font-semibold transition-colors disabled:opacity-70"
            >
              Batal
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ActionModal;