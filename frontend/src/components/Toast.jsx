import React, { useEffect } from 'react';
import { CheckCircle, X } from 'lucide-react';

const Toast = ({ message, isVisible, onClose, duration = 1000 }) => {
  useEffect(() => {
    if (isVisible) {
      const timer = setTimeout(() => {
        onClose();
      }, duration);
      return () => clearTimeout(timer);
    }
  }, [isVisible, duration, onClose]);

  if (!isVisible) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 animate-slide-up">
      {/* [UPDATE] Styles untuk Dark Mode */}
      <div className="bg-white dark:bg-slate-800 rounded-lg shadow-2xl border border-slate-200 dark:border-slate-700 p-4 flex items-center gap-3 max-w-sm transition-colors">
        <div className="shrink-0">
          <CheckCircle className="w-5 h-5 text-emerald-500 dark:text-emerald-400" />
        </div>
        <p className="text-sm font-medium text-slate-900 dark:text-white flex-1">{message}</p>
        <button
          onClick={onClose}
          className="shrink-0 p-1 hover:bg-slate-100 dark:hover:bg-slate-700 rounded transition-colors"
        >
          <X className="w-4 h-4 text-slate-500 dark:text-slate-400" />
        </button>
      </div>
    </div>
  );
};

export default Toast;