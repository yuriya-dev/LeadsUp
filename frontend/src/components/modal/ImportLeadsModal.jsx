import React, { useState, useRef, useEffect } from 'react';
import { X, Upload, FileSpreadsheet, Loader2, Download, AlertCircle } from 'lucide-react';
import leadService from '../../services/leadService';

const ImportLeadsModal = ({ isOpen, onClose, onSaveSuccess }) => {
  const [file, setFile] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const fileInputRef = useRef(null);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile && selectedFile.type === "text/csv") {
      setFile(selectedFile);
      setError('');
    } else {
      setFile(null);
      setError('Mohon upload file dengan format .csv');
    }
  };

  const parseCSV = (text) => {
    const lines = text.split('\n');
    const headers = lines[0].split(',').map(h => h.trim().replace(/"/g, '')); 
    const result = [];
    for (let i = 1; i < lines.length; i++) {
      if (!lines[i].trim()) continue; 
      const obj = {};
      const currentline = lines[i].split(',');
      for (let j = 0; j < headers.length; j++) {
        const headerLower = headers[j].toLowerCase();
        let val = currentline[j] ? currentline[j].trim().replace(/"/g, '') : '';
        if (headerLower.includes('nama')) obj['nama'] = val;
        else if (headerLower.includes('telepon') || headerLower.includes('nomor')) obj['telepon'] = val;
        else if (headerLower.includes('pekerjaan')) obj['pekerjaan'] = val;
        else if (headerLower.includes('domisili') || headerLower.includes('kota')) obj['domisili'] = val;
        else if (headerLower.includes('umur')) obj['umur'] = val;
        else if (headerLower.includes('jenis kelamin') || headerLower.includes('gender')) obj['jenis_kelamin'] = val;
        else if (headerLower.includes('sektor') || headerLower.includes('industri')) obj['sektor_industri'] = val;
        else if (headerLower.includes('nikah') || headerLower.includes('kawin')) obj['status_pernikahan'] = val;
        else if (headerLower.includes('prioritas')) obj['prioritas'] = val;
        else if (headerLower.includes('probabilitas') || headerLower.includes('skor')) obj['probabilitas_ml'] = val;
        else if (headerLower.includes('saldo') || headerLower.includes('balance')) obj['saldo'] = val;
      }
      result.push(obj);
    }
    return result;
  };

  const handleUpload = async () => {
    if (!file) return;
    setIsLoading(true);
    setError('');
    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        const text = e.target.result;
        const jsonData = parseCSV(text);
        if (jsonData.length === 0) throw new Error("File CSV kosong atau format salah.");
        await leadService.importLeads(jsonData);
        onSaveSuccess(); 
        handleClose();
      } catch (err) {
        console.error(err);
        setError(err.response?.data?.message || err.message || 'Gagal mengimport data.');
      } finally {
        setIsLoading(false);
      }
    };
    reader.readAsText(file);
  };

  const handleClose = () => {
    setFile(null);
    setError('');
    if (fileInputRef.current) fileInputRef.current.value = "";
    onClose();
  };

  const downloadTemplate = () => {
    const csvContent = "Nama Lengkap,Nomor Telepon,Umur,Jenis Kelamin,Pekerjaan,Sektor Industri,Status Pernikahan,Domisili,Prioritas,Probabilitas\nBudi Santoso,08123456789,45,Laki-laki,Pengusaha,Teknologi,Menikah,Jakarta,high,85\nSiti Aminah,08198765432,30,Perempuan,Guru,Pendidikan,Belum Menikah,Bandung,medium,60";
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'template_leads_lengkap.csv';
    a.click();
  };

  return (
    <div 
      className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4"
      onClick={handleClose} 
    >
      <div 
        className="bg-white dark:bg-slate-800 rounded-xl shadow-2xl max-w-md w-full overflow-hidden transition-colors"
        onClick={(e) => e.stopPropagation()} 
      >
        <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-700 flex justify-between items-center bg-slate-50 dark:bg-slate-800/50">
          <h3 className="font-bold text-slate-800 dark:text-white text-lg">Import Leads (CSV)</h3>
          <button onClick={handleClose} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          {error && (
            <div className="bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 text-sm p-3 rounded-lg border border-red-200 dark:border-red-800">
              <p className="flex items-center gap-2"><AlertCircle className="w-4 h-4" /> {error}</p>
            </div>
          )}

          <div className="border-2 border-dashed border-slate-300 dark:border-slate-600 rounded-xl p-8 text-center hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors cursor-pointer" onClick={() => fileInputRef.current.click()}>
            <input type="file" accept=".csv" ref={fileInputRef} onChange={handleFileChange} className="hidden" />
            {file ? (
                <div className="flex flex-col items-center">
                    <FileSpreadsheet className="w-10 h-10 text-emerald-600 dark:text-emerald-400 mb-2" />
                    <p className="font-medium text-slate-800 dark:text-slate-200">{file.name}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{(file.size / 1024).toFixed(2)} KB</p>
                </div>
            ) : (
                <div className="flex flex-col items-center">
                    <Upload className="w-10 h-10 text-slate-400 dark:text-slate-500 mb-2" />
                    <p className="text-sm font-medium text-slate-600 dark:text-slate-300">Klik untuk upload file .CSV</p>
                    <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">Maksimal 5MB</p>
                </div>
            )}
          </div>

          <div className="flex justify-between items-center pt-2">
             <button type="button" onClick={downloadTemplate} className="text-xs text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 hover:underline flex items-center gap-1">
                <Download className="w-3 h-3" /> Download Template CSV
             </button>
          </div>

          <div className="flex gap-3 pt-2">
            <button onClick={handleClose} className="flex-1 px-4 py-2.5 text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 rounded-lg font-medium text-sm transition-colors" disabled={isLoading}>Batal</button>
            <button onClick={handleUpload} disabled={!file || isLoading} className="flex-1 px-4 py-2.5 text-white bg-[#184b86] hover:bg-[#0f3a6b] dark:bg-blue-600 dark:hover:bg-blue-700 rounded-lg font-medium text-sm transition-colors flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed">
              {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Upload & Proses'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ImportLeadsModal;