import React, { useState, useEffect } from 'react';
import { User, Mail, Lock, Moon, Sun, LogOut, Bell, Shield, Globe, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext'; 
import Toast from '../components/Toast'; 
import ConfirmationModal from '../components/modal/ConfirmationModal'; // Import Modal

const SettingsPage = () => {
  const { user, logout, updatePassword, verifyOldPassword } = useAuth();
  
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem('theme') === 'dark');
  const [notifications, setNotifications] = useState(true);
  
  const [passForm, setPassForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  // State Modal Logout
  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [darkMode]);

  // Trigger Modal Logout
  const handleLogoutClick = () => {
    setIsLogoutModalOpen(true);
  };

  // Proses Logout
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

  const userData = {
    name: user?.user_metadata?.full_name || 'User',
    email: user?.email || '-',
    role: user?.user_metadata?.role || 'Sales' 
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <div className="responsive-container p-3 sm:p-6 max-w-3xl mx-auto">
        <div className="mb-4 sm:mb-8 pb-3 sm:pb-4 border-b border-slate-200">
          <h1 className="text-xl sm:text-2xl md:text-3xl font-bold mb-2 text-center sm:text-left" style={{ color: '#184b86' }}>Settings</h1>
        </div>

        <div className="space-y-4 sm:space-y-6">
          {/* Profile Information */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 sm:p-6">
            <div className="flex items-center gap-2 sm:gap-3 mb-4 sm:mb-6">
              <div className="bg-gradient-to-br from-blue-500 to-blue-600 p-2 rounded-lg">
                <User className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
              </div>
              <h2 className="text-lg sm:text-xl font-bold text-slate-800">Informasi Profil</h2>
            </div>
            
            <div className="space-y-3 sm:space-y-4">
              <div>
                <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 mb-2">
                  <User className="w-4 h-4 text-slate-500" />
                  Nama User
                </label>
                <input
                  type="text"
                  value={userData.name}
                  readOnly
                  className="w-full px-3 sm:px-4 py-2.5 sm:py-3 text-sm sm:text-base border border-slate-300 rounded-lg bg-slate-50 text-slate-700 cursor-not-allowed"
                />
              </div>

              <div>
                <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 mb-2">
                  <Mail className="w-4 h-4 text-slate-500" />
                  Email
                </label>
                <input
                  type="email"
                  value={userData.email}
                  readOnly
                  className="w-full px-3 sm:px-4 py-2.5 sm:py-3 text-sm sm:text-base border border-slate-300 rounded-lg bg-slate-50 text-slate-700 cursor-not-allowed"
                />
              </div>

              <div>
                <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 mb-2">
                  <Shield className="w-4 h-4 text-slate-500" />
                  Role
                </label>
                <input
                  type="text"
                  value={userData.role.toUpperCase()}
                  readOnly
                  className="w-full px-3 sm:px-4 py-2.5 sm:py-3 text-sm sm:text-base border border-slate-300 rounded-lg bg-slate-50 text-slate-700 cursor-not-allowed"
                />
              </div>
            </div>
          </div>

          {/* Change Password */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 sm:p-6">
            <div className="flex items-center gap-2 sm:gap-3 mb-4 sm:mb-6">
              <div className="bg-gradient-to-br from-emerald-500 to-emerald-600 p-2 rounded-lg">
                <Lock className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
              </div>
              <h2 className="text-lg sm:text-xl font-bold text-slate-800">Ganti Password</h2>
            </div>
            
            <form onSubmit={handleChangePassword} className="space-y-3 sm:space-y-4">
              <div>
                <label className="text-sm font-semibold text-slate-700 mb-2 block">
                  Password Lama
                </label>
                <input
                  type="password"
                  value={passForm.currentPassword}
                  onChange={(e) => setPassForm({...passForm, currentPassword: e.target.value})}
                  placeholder="Masukkan password lama"
                  className="w-full px-3 sm:px-4 py-2.5 sm:py-3 text-sm sm:text-base border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="text-sm font-semibold text-slate-700 mb-2 block">
                  Password Baru
                </label>
                <input
                  type="password"
                  value={passForm.newPassword}
                  onChange={(e) => setPassForm({...passForm, newPassword: e.target.value})}
                  placeholder="Masukkan password baru"
                  className="w-full px-3 sm:px-4 py-2.5 sm:py-3 text-sm sm:text-base border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="text-sm font-semibold text-slate-700 mb-2 block">
                  Konfirmasi Password Baru
                </label>
                <input
                  type="password"
                  value={passForm.confirmPassword}
                  onChange={(e) => setPassForm({...passForm, confirmPassword: e.target.value})}
                  placeholder="Konfirmasi password baru"
                  className="w-full px-3 sm:px-4 py-2.5 sm:py-3 text-sm sm:text-base border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <button 
                type="submit"
                disabled={isSubmitting}
                className="flex items-center justify-center gap-2 px-6 py-2.5 sm:py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-semibold shadow-sm transition-colors w-full sm:w-auto text-sm sm:text-base disabled:opacity-70"
              >
                {isSubmitting ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                    <Lock className="w-4 h-4 sm:w-5 sm:h-5" />
                )}
                {isSubmitting ? 'Memproses...' : 'Update Password'}
              </button>
            </form>
          </div>

          {/* Preferences */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 sm:p-6">
            <div className="flex items-center gap-2 sm:gap-3 mb-4 sm:mb-6">
              <div className="bg-gradient-to-br from-purple-500 to-purple-600 p-2 rounded-lg">
                <Globe className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
              </div>
              <h2 className="text-lg sm:text-xl font-bold text-slate-800">Preferensi</h2>
            </div>
            
            <div className="space-y-3 sm:space-y-4">
              {/* Theme Toggle */}
              <div className="flex items-center justify-between p-3 sm:p-4 bg-slate-50 rounded-lg">
                <div className="flex items-center gap-2 sm:gap-3">
                  {darkMode ? <Moon className="w-4 h-4 sm:w-5 sm:h-5 text-slate-600" /> : <Sun className="w-4 h-4 sm:w-5 sm:h-5 text-slate-600" />}
                  <div>
                    <p className="font-semibold text-sm sm:text-base text-slate-900">Mode {darkMode ? 'Gelap' : 'Terang'}</p>
                    <p className="text-xs sm:text-sm text-slate-500">Ubah tampilan aplikasi</p>
                  </div>
                </div>
                <button
                  onClick={() => setDarkMode(!darkMode)}
                  className={`relative inline-flex h-7 w-12 items-center rounded-full transition-colors ${
                    darkMode ? 'bg-blue-600' : 'bg-slate-300'
                  }`}
                >
                  <span
                    className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform shadow-md ${
                      darkMode ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>

              {/* Notifications Toggle */}
              <div className="flex items-center justify-between p-3 sm:p-4 bg-slate-50 rounded-lg">
                <div className="flex items-center gap-2 sm:gap-3">
                  <Bell className="w-4 h-4 sm:w-5 sm:h-5 text-slate-600" />
                  <div>
                    <p className="font-semibold text-sm sm:text-base text-slate-900">Notifikasi</p>
                    <p className="text-xs sm:text-sm text-slate-500">Terima notifikasi penting</p>
                  </div>
                </div>
                <button
                  onClick={() => setNotifications(!notifications)}
                  className={`relative inline-flex h-7 w-12 items-center rounded-full transition-colors ${
                    notifications ? 'bg-blue-600' : 'bg-slate-300'
                  }`}
                >
                  <span
                    className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform shadow-md ${
                      notifications ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
            </div>
          </div>

          {/* Logout */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 sm:p-6">
            <button 
                onClick={handleLogoutClick}
                className="flex items-center justify-center gap-2 px-6 py-2.5 sm:py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 w-full font-semibold shadow-sm transition-colors text-sm sm:text-base"
            >
              <LogOut className="w-4 h-4 sm:w-5 sm:h-5" />
              Logout dari Akun
            </button>
          </div>
        </div>

        {/* Toast Notification */}
        <Toast 
          message={toastMessage}
          isVisible={showToast}
          onClose={() => setShowToast(false)}
          duration={3000}
        />
        
        {/* Confirmation Modal Logout */}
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

      </div>
    </div>
  );
};

export default SettingsPage;