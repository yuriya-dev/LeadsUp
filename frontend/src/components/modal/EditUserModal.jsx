import React, { useState, useEffect } from 'react';
import { X, Loader2, User, Mail, Lock, Shield, Image as ImageIcon, UploadCloud, Trash2 } from 'lucide-react';
import userService from '../../services/userService';
import supabase from '../../config/supabase'; 

const EditUserModal = ({ isOpen, onClose, user, onSaveSuccess, isSelfEdit = false }) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '', 
    role: 'sales',
    avatar_url: ''
  });
  const [avatarFile, setAvatarFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (user && isOpen) {
      setFormData({
        name: user.name || '',
        email: user.email || '',
        password: '',
        role: user.role || 'sales',
        avatar_url: user.avatar_url || ''
      });
      setAvatarFile(null);
      setPreviewUrl(user.avatar_url || '');
    }
  }, [user, isOpen]);

  // Handle Escape Key
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };

    if (isOpen) window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !user) return null;

  const userRole = (user.role || '').toLowerCase();
  const isAdmin = userRole === 'admin';
  const isEmailLocked = isSelfEdit && !isAdmin;
  const showPasswordField = !isSelfEdit || isAdmin;
  const showRoleField = !isSelfEdit;

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
        if (file.size > 2 * 1024 * 1024) { 
            alert("Ukuran file maksimal 2MB");
            return;
        }
        setAvatarFile(file);
        setPreviewUrl(URL.createObjectURL(file));
    }
  };

  const handleRemovePhoto = () => {
    setAvatarFile(null);
    setPreviewUrl('');
    setFormData({ ...formData, avatar_url: '' });
  };

  const uploadAvatarToSupabase = async (file) => {
      const fileExt = file.name.split('.').pop();
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`;
      const filePath = `${fileName}`;
      const { error: uploadError } = await supabase.storage.from('avatars').upload(filePath, file);
      if (uploadError) throw uploadError;
      const { data } = supabase.storage.from('avatars').getPublicUrl(filePath);
      return data.publicUrl;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      let finalAvatarUrl = formData.avatar_url;
      
      if (avatarFile) {
          finalAvatarUrl = await uploadAvatarToSupabase(avatarFile);
      }
      else if (!previewUrl) {
          finalAvatarUrl = null;
      }

      const updatedData = { ...formData, avatar_url: finalAvatarUrl };
      await userService.updateUser(user.id, updatedData);
      onSaveSuccess(); 
      onClose();
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || err.message || 'Gagal mengupdate user.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div 
      className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4"
      onClick={onClose} // Backdrop Click
    >
      <div 
        className="bg-white dark:bg-slate-800 rounded-xl shadow-2xl max-w-md w-full overflow-hidden flex flex-col max-h-[90vh] transition-colors"
        onClick={(e) => e.stopPropagation()} // Stop Prop
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-700 flex justify-between items-center bg-slate-50 dark:bg-slate-800/50 flex-shrink-0">
          <h3 className="font-bold text-slate-800 dark:text-white text-lg">
            {isSelfEdit ? 'Edit Profil Saya' : 'Edit Sales Agent'}
          </h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto">
          {error && (
            <div className="bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 text-sm p-3 rounded-lg border border-red-200 dark:border-red-800">
              {error}
            </div>
          )}

          {/* Upload Foto */}
          <div className="flex flex-col items-center mb-4">
             <div className="w-24 h-24 rounded-full overflow-hidden border-4 border-slate-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 mb-3 relative group">
                {previewUrl ? (
                    <img src={previewUrl} alt="Preview" className="w-full h-full object-cover" />
                ) : (
                    <div className="w-full h-full flex items-center justify-center text-slate-300 dark:text-slate-600">
                        <User className="w-12 h-12" />
                    </div>
                )}
                
                {/* Overlay saat hover (untuk ganti) */}
                <label htmlFor="avatar-upload" className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer z-10">
                    <UploadCloud className="w-8 h-8 text-white" />
                </label>
             </div>
             
             <div className="flex items-center gap-3">
                 <input 
                    id="avatar-upload" 
                    type="file" 
                    accept="image/*" 
                    onChange={handleFileChange} 
                    className="hidden" 
                 />
                 
                 <label htmlFor="avatar-upload" className="text-sm text-blue-600 dark:text-blue-400 font-medium cursor-pointer hover:text-blue-700 dark:hover:text-blue-300">
                    {avatarFile || previewUrl ? 'Ganti Foto' : 'Upload Foto Baru'}
                 </label>

                 {/* [BARU] Tombol Hapus Foto */}
                 {(previewUrl || avatarFile) && (
                    <button 
                        type="button" 
                        onClick={handleRemovePhoto}
                        className="text-slate-400 hover:text-red-500 dark:hover:text-red-400 p-1 rounded-full hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
                        title="Hapus Foto"
                    >
                        <Trash2 className="w-4 h-4" />
                    </button>
                 )}
             </div>
             <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">Max 2MB (JPG, PNG)</p>
          </div>

          {/* Nama */}
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Nama Lengkap</label>
            <div className="relative">
              <User className="absolute left-3 top-2.5 w-4 h-4 text-slate-400 dark:text-slate-500" />
              <input 
                type="text" 
                name="name" 
                value={formData.name} 
                onChange={handleChange} 
                className="w-full pl-9 pr-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm bg-white dark:bg-slate-900 text-slate-900 dark:text-white placeholder-slate-400"
                required 
              />
            </div>
          </div>

          {/* Email */}
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Email</label>
            <div className="relative">
              <Mail className="absolute left-3 top-2.5 w-4 h-4 text-slate-400 dark:text-slate-500" />
              <input 
                type="email" 
                name="email" 
                value={formData.email} 
                onChange={handleChange} 
                disabled={isEmailLocked} 
                className={`w-full pl-9 pr-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm ${isEmailLocked ? 'bg-slate-100 dark:bg-slate-800 text-slate-500 cursor-not-allowed' : 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white'}`} 
                required 
              />
            </div>
            {isEmailLocked && <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">*Hubungi admin untuk ganti email.</p>}
          </div>

          {/* Role */}
          {showRoleField && (
            <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Role</label>
                <div className="relative">
                <Shield className="absolute left-3 top-2.5 w-4 h-4 text-slate-400 dark:text-slate-500" />
                <select 
                    name="role" 
                    value={formData.role} 
                    onChange={handleChange} 
                    className="w-full pl-9 pr-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                >
                    <option value="sales">Sales Agent</option>
                    <option value="admin">Administrator</option>
                </select>
                </div>
            </div>
          )}

          {/* Password Field */}
          {showPasswordField && (
             <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    {isSelfEdit ? 'Ubah Password (Admin Override)' : 'Reset Password'} <span className="text-slate-400 dark:text-slate-500 font-normal">(Opsional)</span>
                </label>
                <div className="relative">
                <Lock className="absolute left-3 top-2.5 w-4 h-4 text-slate-400 dark:text-slate-500" />
                <input 
                    type="password" 
                    name="password" 
                    value={formData.password} 
                    onChange={handleChange} 
                    className="w-full pl-9 pr-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm bg-white dark:bg-slate-900 text-slate-900 dark:text-white placeholder-slate-400"
                    placeholder="Isi untuk mengubah password" 
                    minLength={6} 
                />
                </div>
            </div>
          )}
        </form>

        {/* Footer Actions */}
        <div className="p-6 border-t border-slate-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 flex-shrink-0">
            <div className="flex gap-3">
                <button 
                    type="button" 
                    onClick={onClose} 
                    className="flex-1 px-4 py-2.5 text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-600 rounded-lg font-medium text-sm transition-colors" 
                    disabled={isLoading}
                >
                    Batal
                </button>
                <button 
                    onClick={handleSubmit} 
                    className="flex-1 px-4 py-2.5 text-white bg-[#184b86] hover:bg-[#0f3a6b] dark:bg-blue-600 dark:hover:bg-blue-700 rounded-lg font-medium text-sm transition-colors flex items-center justify-center gap-2" 
                    disabled={isLoading}
                >
                    {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Simpan Perubahan'}
                </button>
            </div>
        </div>
      </div>
    </div>
  );
};

export default EditUserModal;