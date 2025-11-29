import React, { useState } from 'react';
import { User, Mail, Lock, Moon, Sun, LogOut, Bell, Shield, Globe, Loader2, Edit2, Eye, EyeOff } from 'lucide-react';
import { Helmet } from 'react-helmet-async';
import { useAuth } from '../context/AuthContext'; 
import { useTheme } from '../context/ThemeContext'; // [BARU] Import ThemeContext
import Toast from '../components/Toast'; 
import ConfirmationModal from '../components/modal/ConfirmationModal';
import EditUserModal from '../components/modal/EditUserModal'; 

const SettingsPage = () => {
  const { user, logout, updatePassword, verifyOldPassword, refreshUser } = useAuth();
  const { darkMode, toggleTheme } = useTheme(); // [BARU] Gunakan Global State
  
  // State Preferensi Lainnya
  const [notifications, setNotifications] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('notifications') === 'true';
    }
    return true;
  });
  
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

  // [HAPUS] useEffect untuk dark mode lokal dihapus karena sudah ditangani di ThemeContext

  // --- HANDLERS ---

  const handleToggleNotifications = () => {
    setNotifications(prev => {
      const newState = !prev;
      localStorage.setItem('notifications', String(newState));
      setToastMessage(newState ? 'Notifikasi diaktifkan ✅' : 'Notifikasi dinonaktifkan 🔕');
      setShowToast(true);
      return newState;
    });
  };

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

  const toggleShow = (field) => {
    setShowPassword(prev => ({ ...prev, [field]: !prev[field] }));
  };

  const userData = {
    name: user?.user_metadata?.full_name || 'User',
    email: user?.email || '-',
    role: user?.user_metadata?.role || 'Sales',
    avatar: user?.user_metadata?.avatar_url || null
  };

  const userForModal = user ? {
      id: user.id,
      name: userData.name,
      email: userData.email,
      role: userData.role,
      avatar_url: userData.avatar
  } : null;

  return (
    // Background utama berubah warna saat dark mode
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800 transition-colors duration-300">
      <Helmet>
        <title>Settings | Bank Portal</title>
      </Helmet>
      <div className="responsive-container p-4 sm:p-6 max-w-7xl mx-auto">
        
        {/* Header */}
        <div className="mb-4 sm:mb-8 pb-3 sm:pb-4 border-b border-slate-200 dark:border-slate-700">
          <h1 className="text-xl sm:text-2xl md:text-3xl font-bold mb-2 text-center sm:text-left text-[#184b86] dark:text-white transition-colors">Settings</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Kelola profil dan preferensi akun Anda</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* KOLOM KIRI: Profil & Preferensi */}
          <div className="space-y-6">
            
            {/* Kartu Profil */}
            <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden transition-colors">
              <div className="h-24 bg-gradient-to-r from-blue-600 to-blue-800 relative">
                 <button 
                    onClick={() => setIsEditProfileOpen(true)}
                    className="absolute top-4 right-4 p-2 bg-white dark:bg-slate-800/20 hover:bg-white backdrop-blur-sm rounded-full text-slate-400 dark:text-white transition-colors"
                    title="Edit Profil"
                    type="button"
                 >
                    <Edit2 className="w-4 h-4" />
                 </button>
              </div>
              <div className="px-6 pb-6">
                <div className="relative -mt-12 mb-4 flex justify-between items-end">
                   <div className="w-24 h-24 rounded-full border-4 border-white dark:border-slate-800 bg-slate-100 dark:bg-slate-700 overflow-hidden shadow-md flex items-center justify-center">
                      {userData.avatar ? (
                        <img src={userData.avatar} alt="Profile" className="w-full h-full object-cover" />
                      ) : (
                        <User className="w-10 h-10 text-slate-400 dark:text-slate-500" />
                      )}
                   </div>
                   <span className="mb-2 px-3 py-1 bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 text-xs font-bold uppercase tracking-wider rounded-full border border-blue-100 dark:border-blue-800">
                      {userData.role}
                   </span>
                </div>
                
                <div>
                  <h2 className="text-xl font-bold text-slate-900 dark:text-white">{userData.name}</h2>
                  <p className="text-slate-500 dark:text-slate-400 text-sm flex items-center gap-1.5 mt-1">
                    <Mail className="w-3.5 h-3.5" /> {userData.email}
                  </p>
                </div>
              </div>
            </div>

            {/* Preferensi */}
            <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 p-6 transition-colors">
               <h3 className="text-sm font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-4">Preferensi</h3>
               <div className="space-y-4">
                  {/* Theme Toggle */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-lg transition-colors ${darkMode ? 'bg-slate-700 text-yellow-400' : 'bg-orange-100 text-orange-600'}`}>
                        {darkMode ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
                      </div>
                      <div>
                        <p className="font-medium text-slate-900 dark:text-white">Tampilan</p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">{darkMode ? 'Mode Gelap' : 'Mode Terang'}</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={toggleTheme} // [PENTING] Gunakan fungsi dari Context
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${darkMode ? 'bg-blue-600' : 'bg-slate-300'}`}
                    >
                      <span className={`inline-block h-4 w-4 transform rounded-full bg-white dark:bg-slate-800 transition-transform ${darkMode ? 'translate-x-6' : 'translate-x-1'}`} />
                    </button>
                  </div>
                  
                  {/* Notifikasi Toggle */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-lg bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-300">
                        <Bell className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="font-medium text-slate-900 dark:text-white">Notifikasi</p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">Terima update leads</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={handleToggleNotifications}
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${notifications ? 'bg-blue-600' : 'bg-slate-300'}`}
                    >
                      <span className={`inline-block h-4 w-4 transform rounded-full bg-white dark:bg-slate-800 transition-transform ${notifications ? 'translate-x-6' : 'translate-x-1'}`} />
                    </button>
                  </div>
               </div>
            </div>

          </div>

          {/* KOLOM KANAN: Keamanan & Danger Zone */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Form Ganti Password */}
            <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 p-6 transition-colors">
              <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-100 dark:border-slate-700">
                <div className="p-2 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 rounded-lg">
                  <Lock className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-slate-800 dark:text-white">Keamanan Akun</h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Perbarui password Anda secara berkala</p>
                </div>
              </div>

              <form onSubmit={handleChangePassword} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                   {/* Password Lama */}
                   <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Password Lama</label>
                      <div className="relative">
                        <input
                          type={showPassword.current ? "text" : "password"}
                          value={passForm.currentPassword}
                          onChange={(e) => setPassForm({...passForm, currentPassword: e.target.value})}
                          className="w-full pl-4 pr-10 py-2.5 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder-slate-400"
                          placeholder="••••••••"
                        />
                        <button type="button" onClick={() => toggleShow('current')} className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300">
                          {showPassword.current ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                   </div>

                   {/* Password Baru */}
                   <div>
                      <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Password Baru</label>
                      <div className="relative">
                        <input
                          type={showPassword.new ? "text" : "password"}
                          value={passForm.newPassword}
                          onChange={(e) => setPassForm({...passForm, newPassword: e.target.value})}
                          className="w-full pl-4 pr-10 py-2.5 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder-slate-400"
                          placeholder="Min. 6 karakter"
                        />
                        <button type="button" onClick={() => toggleShow('new')} className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300">
                          {showPassword.new ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                   </div>

                   {/* Konfirmasi Password */}
                   <div>
                      <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Konfirmasi Password</label>
                      <div className="relative">
                        <input
                          type={showPassword.confirm ? "text" : "password"}
                          value={passForm.confirmPassword}
                          onChange={(e) => setPassForm({...passForm, confirmPassword: e.target.value})}
                          className="w-full pl-4 pr-10 py-2.5 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder-slate-400"
                          placeholder="Ulangi password baru"
                        />
                        <button type="button" onClick={() => toggleShow('confirm')} className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300">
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
            <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-red-100 dark:border-red-900/30 overflow-hidden transition-colors">
               <div className="p-6">
                 <h3 className="text-red-700 dark:text-red-400 font-bold text-lg mb-1">Danger Zone</h3>
                 <p className="text-slate-500 dark:text-slate-400 text-sm mb-4">Tindakan di bawah ini akan mempengaruhi sesi login Anda saat ini.</p>
                 
                 <div className="flex items-center justify-between p-4 bg-red-50 dark:bg-red-900/10 rounded-lg border border-red-100 dark:border-red-900/30">
                    <div>
                        <p className="font-medium text-red-900 dark:text-red-300">Keluar dari Aplikasi</p>
                        <p className="text-xs text-red-700/70 dark:text-red-400/70">Sesi Anda akan berakhir di perangkat ini.</p>
                    </div>
                    <button 
                        onClick={handleLogoutClick}
                        className="px-4 py-2 bg-white dark:bg-slate-700 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-800 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 font-medium text-sm transition-colors shadow-sm"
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

        {/* Reusing EditUserModal for Self-Edit */}
        <EditUserModal 
            isOpen={isEditProfileOpen}
            onClose={() => setIsEditProfileOpen(false)}
            user={userForModal}
            isSelfEdit={true}
            onSaveSuccess={async () => {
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