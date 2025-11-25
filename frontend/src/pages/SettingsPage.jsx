import React, { useState, useEffect } from 'react';
import { User, Mail, Lock, Moon, Sun, LogOut, Bell, Shield, Globe, Loader2, Camera, Edit2, Eye, EyeOff, ChevronRight } from 'lucide-react';
import { Helmet } from 'react-helmet-async';

import { useAuth } from '../context/AuthContext'; 
import Toast from '../components/Toast'; 
import ConfirmationModal from '../components/modal/ConfirmationModal';
import EditUserModal from '../components/modal/EditUserModal';

const SettingsPage = () => {
  const { user, logout, updatePassword, verifyOldPassword, refreshUser } = useAuth();
  
  // State Preferensi
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem('theme') === 'dark');
  const [notifications, setNotifications] = useState(true);
  
  // State Password Form
  const [passForm, setPassForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [showPassword, setShowPassword] = useState({
    current: false,
    new: false,
    confirm: false
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // State UI
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  
  // Modals
  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);
  const [isEditProfileOpen, setIsEditProfileOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  // Efek Dark Mode
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [darkMode]);

  // --- HANDLERS ---

  const handleLogoutClick = () => setIsLogoutModalOpen(true);

  const handleConfirmLogout = async () => {
    setIsLoggingOut(true);
    try {
      await logout();
    } catch (error) {
      console.error("Logout error:", error);
      setIsLoggingOut(false);
      setIsLogoutModalOpen(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    
    if (!passForm.currentPassword || !passForm.newPassword || !passForm.confirmPassword) {
      alert("Mohon isi semua kolom password.");
      return;
    }
    if (passForm.newPassword !== passForm.confirmPassword) {
      alert("Password baru dan konfirmasi tidak cocok.");
      return;
    }
    if (passForm.newPassword.length < 6) {
      alert("Password baru minimal 6 karakter.");
      return;
    }

    setIsSubmitting(true);
    try {
      const isValid = await verifyOldPassword(user.email, passForm.currentPassword);
      if (!isValid) {
        alert("Password lama salah.");
        setIsSubmitting(false);
        return;
      }

      await updatePassword(passForm.newPassword);
      setToastMessage("Password berhasil diperbarui!");
      setShowToast(true);
      setPassForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (error) {
      console.error("Gagal ganti password:", error);
      alert("Gagal memperbarui password: " + error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Helper toggle visibility password
  const toggleShow = (field) => {
    setShowPassword(prev => ({ ...prev, [field]: !prev[field] }));
  };

  // 2. Handle Toggle Notifikasi
  const handleToggleNotifications = () => {
    const newState = !notifications;
    setNotifications(newState);
    localStorage.setItem('notifications', String(newState));
    
    // Beri feedback visual
    setToastMessage(newState ? 'Notifikasi diaktifkan ✅' : 'Notifikasi dinonaktifkan 🔕');
    setShowToast(true);
  };

  // Data User untuk ditampilkan
  const userData = {
    // Gunakan optional chaining dan fallback
    name: user?.user_metadata?.full_name || 'User',
    email: user?.email || '-',
    role: user?.user_metadata?.role || 'Sales',
    avatar: user?.user_metadata?.avatar_url || null
  };
  
  // Helper Object untuk EditUserModal (Self Edit)
  const userForModal = user ? {
      id: user.id,
      name: userData.name,
      email: userData.email,
      role: userData.role,
      avatar_url: userData.avatar
  } : null;

  return (
    <div className="min-h-screen bg-linear-to-br from-slate-50 to-slate-100">
      <Helmet>
        <title>Settings | Bank Portal</title>
      </Helmet>
      <div className="responsive-container p-4 sm:p-6 max-w-7xl mx-auto">
        
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-slate-800" style={{ color: '#184b86' }}>Settings</h1>
          <p className="text-slate-500 mt-1">Kelola profil dan preferensi akun Anda</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* KOLOM KIRI: Profil & Preferensi */}
          <div className="space-y-6">
            
            {/* Kartu Profil */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
              <div className="h-24 bg-linear-to-r from-blue-600 to-blue-800 relative">
                 <button 
                    onClick={() => setIsEditProfileOpen(true)}
                    className="absolute top-4 right-4 p-2 bg-white/20 hover:bg-white/30 backdrop-blur-sm rounded-full text-white transition-colors"
                    title="Edit Profil"
                 >
                    <Edit2 className="w-4 h-4" />
                 </button>
              </div>
              <div className="px-6 pb-6">
                <div className="relative -mt-12 mb-4 flex justify-between items-end">
                   <div className="w-24 h-24 rounded-full border-4 border-white bg-slate-100 overflow-hidden shadow-md flex items-center justify-center">
                      {userData.avatar ? (
                        <img src={userData.avatar} alt="Profile" className="w-full h-full object-cover" />
                      ) : (
                        <User className="w-10 h-10 text-slate-400" />
                      )}
                   </div>
                   <span className="mb-2 px-3 py-1 bg-blue-50 text-blue-700 text-xs font-bold uppercase tracking-wider rounded-full border border-blue-100">
                      {userData.role}
                   </span>
                </div>
                
                <div>
                  <h2 className="text-xl font-bold text-slate-900">{userData.name}</h2>
                  <p className="text-slate-500 text-sm flex items-center gap-1.5 mt-1">
                    <Mail className="w-3.5 h-3.5" /> {userData.email}
                  </p>
                </div>
              </div>
            </div>

            {/* Preferensi */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
               <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4">Preferensi</h3>
               <div className="space-y-4">
                  {/* Theme */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-lg ${darkMode ? 'bg-slate-800 text-white' : 'bg-orange-100 text-orange-600'}`}>
                        {darkMode ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
                      </div>
                      <div>
                        <p className="font-medium text-slate-900">Tampilan</p>
                        <p className="text-xs text-slate-500">{darkMode ? 'Mode Gelap' : 'Mode Terang'}</p>
                      </div>
                    </div>
                    <button
                      onClick={() => setDarkMode(!darkMode)}
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${darkMode ? 'bg-blue-600' : 'bg-slate-300'}`}
                    >
                      <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${darkMode ? 'translate-x-6' : 'translate-x-1'}`} />
                    </button>
                  </div>
                  
                  {/* Notifikasi */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-lg bg-purple-100 text-purple-600">
                        <Bell className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="font-medium text-slate-900">Notifikasi</p>
                        <p className="text-xs text-slate-500">Terima update leads</p>
                      </div>
                    </div>
                    <button
                      onClick={handleToggleNotifications}
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${notifications ? 'bg-blue-600' : 'bg-slate-300'}`}
                    >
                      <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${notifications ? 'translate-x-6' : 'translate-x-1'}`} />
                    </button>
                  </div>
               </div>
            </div>

          </div>

          {/* KOLOM KANAN: Keamanan & Danger Zone */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Form Ganti Password */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
              <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-100">
                <div className="p-2 bg-emerald-100 text-emerald-600 rounded-lg">
                  <Lock className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-slate-800">Keamanan Akun</h2>
                  <p className="text-xs text-slate-500">Perbarui password Anda secara berkala</p>
                </div>
              </div>

              <form onSubmit={handleChangePassword} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                   {/* Password Lama */}
                   <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-slate-700 mb-1.5">Password Lama</label>
                      <div className="relative">
                        <input
                          type={showPassword.current ? "text" : "password"}
                          value={passForm.currentPassword}
                          onChange={(e) => setPassForm({...passForm, currentPassword: e.target.value})}
                          className="w-full pl-4 pr-10 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                          placeholder="••••••••"
                        />
                        <button type="button" onClick={() => toggleShow('current')} className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600">
                          {showPassword.current ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                   </div>

                   {/* Password Baru */}
                   <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1.5">Password Baru</label>
                      <div className="relative">
                        <input
                          type={showPassword.new ? "text" : "password"}
                          value={passForm.newPassword}
                          onChange={(e) => setPassForm({...passForm, newPassword: e.target.value})}
                          className="w-full pl-4 pr-10 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                          placeholder="Min. 6 karakter"
                        />
                        <button type="button" onClick={() => toggleShow('new')} className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600">
                          {showPassword.new ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                   </div>

                   {/* Konfirmasi Password */}
                   <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1.5">Konfirmasi Password</label>
                      <div className="relative">
                        <input
                          type={showPassword.confirm ? "text" : "password"}
                          value={passForm.confirmPassword}
                          onChange={(e) => setPassForm({...passForm, confirmPassword: e.target.value})}
                          className="w-full pl-4 pr-10 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                          placeholder="Ulangi password baru"
                        />
                        <button type="button" onClick={() => toggleShow('confirm')} className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600">
                          {showPassword.confirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                   </div>
                </div>

                <div className="pt-2 flex justify-end">
                   <button 
                    type="submit"
                    disabled={isSubmitting}
                    className="flex items-center justify-center gap-2 px-6 py-2.5 bg-[#184b86] text-white rounded-lg hover:bg-[#0f3a6b] font-medium shadow-sm transition-colors text-sm disabled:opacity-70"
                   >
                    {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Simpan Password'}
                   </button>
                </div>
              </form>
            </div>

            {/* Danger Zone */}
            <div className="bg-white rounded-xl shadow-sm border border-red-100 overflow-hidden">
               <div className="p-6">
                 <h3 className="text-red-700 font-bold text-lg mb-1">Danger Zone</h3>
                 <p className="text-slate-500 text-sm mb-4">Tindakan di bawah ini akan mempengaruhi sesi login Anda saat ini.</p>
                 
                 <div className="flex items-center justify-between p-4 bg-red-50 rounded-lg border border-red-100">
                    <div>
                        <p className="font-medium text-red-900">Keluar dari Aplikasi</p>
                        <p className="text-xs text-red-700/70">Sesi Anda akan berakhir di perangkat ini.</p>
                    </div>
                    <button 
                        onClick={handleLogoutClick}
                        className="px-4 py-2 bg-white text-red-600 border border-red-200 rounded-lg hover:bg-red-50 font-medium text-sm transition-colors shadow-sm"
                    >
                        Logout
                    </button>
                 </div>
               </div>
            </div>

          </div>
        </div>

        {/* Modals & Toasts */}
        <Toast 
          message={toastMessage}
          isVisible={showToast}
          onClose={() => setShowToast(false)}
          duration={3000}
        />
        
        <ConfirmationModal
            isOpen={isLogoutModalOpen}
            onClose={() => setIsLogoutModalOpen(false)}
            onConfirm={handleConfirmLogout}
            title="Konfirmasi Keluar"
            message="Apakah Anda yakin ingin keluar dari aplikasi? Sesi Anda akan diakhiri."
            type="danger"
            confirmLabel="Ya, Keluar"
            isLoading={isLoggingOut}
        />

        {/* EditUserModal for Self-Edit */}
        <EditUserModal 
            isOpen={isEditProfileOpen}
            onClose={() => setIsEditProfileOpen(false)}
            user={userForModal}
            isSelfEdit={true}
            onSaveSuccess={ async () => {
                setToastMessage('Profil berhasil diperbarui! Silakan refresh jika belum berubah.');
                setShowToast(true);
                await refreshUser();
            }}
        />

      </div>
    </div>
  );
};

export default SettingsPage;