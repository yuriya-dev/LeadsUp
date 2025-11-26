import React, { useState, useEffect } from 'react';
import { X, Loader2, Megaphone, AlertTriangle, CheckCircle, Info } from 'lucide-react';
import adminService from '../../services/adminService';

const CreateAnnouncementModal = ({ isOpen, onClose, onSaveSuccess }) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    type: 'info'
  });
  const [isLoading, setIsLoading] = useState(false);

  // [BARU] Handle Escape Key
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      await adminService.createAnnouncement(formData);
      onSaveSuccess();
      onClose();
      setFormData({ title: '', description: '', type: 'info' });
    } catch (error) {
      alert('Gagal membuat pengumuman');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div 
      className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4"
      onClick={onClose} // [BARU] Backdrop Click
    >
      <div 
        className="bg-white dark:bg-slate-800 rounded-xl shadow-2xl max-w-md w-full overflow-hidden"
        onClick={(e) => e.stopPropagation()} // [BARU] Stop Propagation
      >
        <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
          <h3 className="font-bold text-slate-800 text-lg flex items-center gap-2">
            <Megaphone className="w-5 h-5 text-blue-600" />
            Buat Pengumuman
          </h3>
          <button onClick={onClose}><X className="w-5 h-5 text-slate-400" /></button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Judul</label>
            <input 
              type="text" 
              required
              value={formData.title}
              onChange={(e) => setFormData({...formData, title: e.target.value})}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500"
              placeholder="Contoh: Maintenance Server"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Isi Pengumuman</label>
            <textarea 
              required
              rows={3}
              value={formData.description}
              onChange={(e) => setFormData({...formData, description: e.target.value})}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 resize-none"
              placeholder="Deskripsi singkat..."
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Tipe</label>
            <div className="flex gap-2">
              {['info', 'warning', 'success'].map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setFormData({...formData, type})}
                  className={`flex-1 py-2 rounded-lg text-xs font-medium border transition-all flex justify-center items-center gap-1 capitalize ${
                    formData.type === type 
                      ? type === 'warning' ? 'bg-red-100 border-red-200 text-red-700' 
                      : type === 'success' ? 'bg-emerald-100 border-emerald-200 text-emerald-700' 
                      : 'bg-blue-100 border-blue-200 text-blue-700'
                      : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                   {type === 'warning' && <AlertTriangle className="w-3 h-3" />}
                   {type === 'success' && <CheckCircle className="w-3 h-3" />}
                   {type === 'info' && <Info className="w-3 h-3" />}
                   {type}
                </button>
              ))}
            </div>
          </div>

          <button 
            type="submit" 
            disabled={isLoading}
            className="w-full py-2.5 bg-[#184b86] text-white rounded-lg hover:bg-[#0f3a6b] font-medium text-sm transition-colors flex justify-center gap-2"
          >
            {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Publikasikan'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default CreateAnnouncementModal;