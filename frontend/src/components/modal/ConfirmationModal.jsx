import React, { useEffect } from 'react';
import { AlertTriangle, RefreshCcw, Loader2, LogOut } from 'lucide-react';

const ConfirmationModal = ({ 
  isOpen, 
  onClose, 
  onConfirm, 
  title, 
  message, 
  type = 'neutral', 
  isLoading = false,
  confirmLabel = 'Ya, Lanjutkan'
}) => {
  
  // [BARU] Handle Escape Key
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const getIcon = () => {
    switch (type) {
      case 'danger': return <AlertTriangle className="w-6 h-6 text-red-600" />;
      case 'success': return <RefreshCcw className="w-6 h-6 text-emerald-600" />;
      default: return <LogOut className="w-6 h-6 text-blue-600" />;
    }
  };

  const getBgIconColor = () => {
    switch (type) {
      case 'danger': return 'bg-red-100';
      case 'success': return 'bg-emerald-100';
      default: return 'bg-blue-100';
    }
  };

  const getButtonColor = () => {
    switch (type) {
      case 'danger': return 'bg-red-600 hover:bg-red-700';
      case 'success': return 'bg-emerald-600 hover:bg-emerald-700';
      default: return 'bg-blue-600 hover:bg-blue-700';
    }
  };

  return (
    <div 
      className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-200"
      onClick={onClose} // [BARU] Backdrop Click
    >
      <div 
        className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6 scale-100 animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()} // [BARU] Stop Propagation
      >
        <div className="flex items-center gap-3 mb-4">
          <div className={`p-3 rounded-full ${getBgIconColor()}`}>
            {getIcon()}
          </div>
          <h3 className="text-lg font-bold text-slate-800">{title}</h3>
        </div>
        
        <p className="text-slate-600 mb-6 leading-relaxed">
          {message}
        </p>
        
        <div className="flex gap-3 justify-end">
          <button
            onClick={onClose}
            disabled={isLoading}
            className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg font-medium transition-colors disabled:opacity-50"
          >
            Batal
          </button>
          <button
            onClick={onConfirm}
            disabled={isLoading}
            className={`px-4 py-2 text-white rounded-lg font-medium transition-colors flex items-center gap-2 disabled:opacity-70 ${getButtonColor()}`}
          >
            {isLoading && <Loader2 className="w-4 h-4 animate-spin" />}
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmationModal;