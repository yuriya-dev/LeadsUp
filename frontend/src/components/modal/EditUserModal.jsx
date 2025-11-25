import React, { useState, useEffect } from 'react';
import { X, Loader2, User, Mail, Lock, Shield, Image as ImageIcon, UploadCloud } from 'lucide-react';
import userService from '../../services/userService';
import supabase from '../../config/supabase'; // Pastikan import supabase client

const EditUserModal = ({ isOpen, onClose, user, onSaveSuccess, isSelfEdit = false }) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '', 
    role: 'sales',
    avatar_url: ''
  });
  
  // State untuk file upload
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
      // Reset file state saat modal dibuka
      setAvatarFile(null);
      setPreviewUrl(user.avatar_url || '');
    }
  }, [user, isOpen]);

  if (!isOpen || !user) return null;

  const userRole = (user.role || '').toLowerCase();
  const isAdmin = userRole === 'admin';
  const isEmailLocked = isSelfEdit && !isAdmin;
  const showPasswordField = !isSelfEdit || isAdmin;
  const showRoleField = !isSelfEdit;

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // Handle pemilihan file dari komputer
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
        if (file.size > 2 * 1024 * 1024) { // Limit 2MB
            alert("Ukuran file maksimal 2MB");
            return;
        }
        setAvatarFile(file);
        // Buat preview lokal agar user bisa melihat gambar sebelum upload
        setPreviewUrl(URL.createObjectURL(file));
    }
  };

  // Fungsi Upload ke Supabase Storage
  const uploadAvatarToSupabase = async (file) => {
      const fileExt = file.name.split('.').pop();
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`;
      const filePath = `${fileName}`;

      // 1. Upload File
      const { error: uploadError } = await supabase.storage
          .from('avatars') // Pastikan bucket 'avatars' sudah dibuat di Supabase
          .upload(filePath, file);

      if (uploadError) throw uploadError;

      // 2. Ambil Public URL
      const { data } = supabase.storage
          .from('avatars')
          .getPublicUrl(filePath);

      return data.publicUrl;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      let finalAvatarUrl = formData.avatar_url;

      // Jika ada file baru dipilih, upload dulu
      if (avatarFile) {
          finalAvatarUrl = await uploadAvatarToSupabase(avatarFile);
      }

      // Update data user dengan URL gambar baru (jika ada)
      const updatedData = {
          ...formData,
          avatar_url: finalAvatarUrl
      };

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
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-md w-full overflow-hidden flex flex-col max-h-[90vh]">
        <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50 flex-shrink-0">
          <h3 className="font-bold text-slate-800 text-lg">
            {isSelfEdit ? 'Edit Profil Saya' : 'Edit Sales Agent'}
          </h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto">
          {error && (
            <div className="bg-red-50 text-red-600 text-sm p-3 rounded-lg border border-red-200">
              {error}
            </div>
          )}

          {/* Upload Foto Section */}
          <div className="flex flex-col items-center mb-4">
             <div className="w-24 h-24 rounded-full overflow-hidden border-4 border-slate-100 bg-slate-50 mb-3 relative group">
                {previewUrl ? (
                    <img src={previewUrl} alt="Preview" className="w-full h-full object-cover" />
                ) : (
                    <div className="w-full h-full flex items-center justify-center text-slate-300">
                        <User className="w-12 h-12" />
                    </div>
                )}
                
                {/* Overlay saat hover */}
                <label htmlFor="avatar-upload" className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
                    <UploadCloud className="w-8 h-8 text-white" />
                </label>
             </div>
             
             <input 
                id="avatar-upload" 
                type="file" 
                accept="image/*" 
                onChange={handleFileChange} 
                className="hidden" 
             />
             
             <label htmlFor="avatar-upload" className="text-sm text-blue-600 font-medium cursor-pointer hover:text-blue-700">
                {avatarFile ? 'Ganti Foto' : 'Upload Foto Baru'}
             </label>
             <p className="text-xs text-slate-400 mt-1">Max 2MB (JPG, PNG)</p>
          </div>

          {/* Nama */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Nama Lengkap</label>
            <div className="relative">
              <User className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                className="w-full pl-9 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 text-sm"
                required
              />
            </div>
          </div>

          {/* Email */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Email</label>
            <div className="relative">
              <Mail className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                disabled={isEmailLocked} 
                className={`w-full pl-9 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 text-sm ${isEmailLocked ? 'bg-slate-100 text-slate-500 cursor-not-allowed' : ''}`}
                required
              />
            </div>
            {isEmailLocked && <p className="text-xs text-slate-500 mt-1">*Hubungi admin untuk ganti email.</p>}
          </div>

          {/* Role */}
          {showRoleField && (
            <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Role</label>
                <div className="relative">
                <Shield className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                <select
                    name="role"
                    value={formData.role}
                    onChange={handleChange}
                    className="w-full pl-9 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 text-sm bg-white"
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
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                    {isSelfEdit ? 'Ubah Password (Admin Override)' : 'Reset Password'} <span className="text-slate-400 font-normal">(Opsional)</span>
                </label>
                <div className="relative">
                <Lock className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                <input
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    className="w-full pl-9 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 text-sm"
                    placeholder="Isi untuk mengubah password"
                    minLength={6}
                />
                </div>
                {isSelfEdit && <p className="text-xs text-slate-500 mt-1">*Sebagai admin, Anda dapat mengubah password langsung di sini.</p>}
            </div>
          )}
        </form>

        {/* Footer Actions */}
        <div className="p-6 border-t border-slate-100 bg-slate-50 flex-shrink-0">
            <div className="flex gap-3">
                <button
                type="button"
                onClick={onClose}
                className="flex-1 px-4 py-2.5 text-slate-600 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg font-medium text-sm transition-colors"
                disabled={isLoading}
                >
                Batal
                </button>
                <button
                onClick={handleSubmit}
                className="flex-1 px-4 py-2.5 text-white bg-[#184b86] hover:bg-[#0f3a6b] rounded-lg font-medium text-sm transition-colors flex items-center justify-center gap-2"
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