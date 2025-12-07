import React, { useState, useEffect, useRef } from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Users, 
  BarChart3, 
  Settings, 
  LogOut,
  Menu,
  X,
  Building2,
  User,
  FileText 
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

import ConfirmationModal from './modal/ConfirmationModal'; 

const Layout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const { logout, user } = useAuth();
  const { darkMode } = useTheme();
  
  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  
  // Ref mainContentRef tidak lagi dibutuhkan untuk scrolling
  // const mainContentRef = useRef(null);

  const displayName = user?.user_metadata?.full_name || 'Sales User';
  const displayEmail = user?.email || 'sales@bank.com';
  const displayAvatar = user?.user_metadata?.avatar_url || null;

  // [BARU] Scroll ke atas saat pindah halaman
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  const handleLogoutClick = () => {
    setIsLogoutModalOpen(true);
  };

  const handleConfirmLogout = async () => {
    setIsLoggingOut(true);
    try {
      await logout();
    } catch (error) {
      console.error("Gagal logout:", error);
      setIsLoggingOut(false);
      setIsLogoutModalOpen(false);
    }
  };

  const navigationGroups = [
    {
      category: "Utama",
      items: [
        { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, path: '/dashboard' },
      ]
    },
    {
      category: "Prospek",
      items: [
        { id: 'nasabah', label: 'Daftar Leads', icon: Users, path: '/nasabah' },
        { id: 'kredit', label: 'Riwayat Pengajuan', icon: FileText, path: '/kredit' },
        { id: 'analytics', label: 'Analytics', icon: BarChart3, path: '/analytics' },
      ]
    },
    {
      category: "System",
      items: [
        { id: 'settings', label: 'Pengaturan', icon: Settings, path: '/settings' },
      ]
    }
  ];

  return (
    // [FIX SCROLL] Gunakan min-h-screen agar bisa scroll native
    <div className="flex min-h-screen bg-slate-50 dark:bg-slate-900 transition-colors duration-300 max-w-full">
      
      {/* Sidebar - Menggunakan Flex Column */}
      <aside className={`fixed inset-y-0 left-0 z-50 w-64 bg-white dark:bg-slate-800 dark:border-r dark:border-slate-700 shadow-xl transform transition-transform duration-300 lg:translate-x-0 flex flex-col ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        
        {/* Header Sidebar / Logo Text */}
        <div className="py-4 shrink-0">
          <div className="flex items-center justify-center">
            {/* [UPDATE] Menggunakan Teks Sesuai Permintaan */}
            <h1 className="text-2xl sm:text-2xl md:text-4xl font-bold italic mb-2 text-center sm:text-left text-[#184b86] dark:text-white transition-colors">LeadsUp</h1>
            <button
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden absolute right-4 top-4 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="px-6 shrink-0">
          <div className="border-t border-slate-200 dark:border-slate-700"></div>
        </div>

        {/* Profile Sales Section */}
        <div className="px-6 py-6 shrink-0">
          <div className="flex flex-col items-center text-center">
            <div className="w-24 h-24 rounded-full overflow-hidden mb-4 border-2 border-slate-100 dark:border-slate-600 shadow-sm bg-slate-100 dark:bg-slate-700 flex items-center justify-center">
              {displayAvatar ? (
                <img 
                  src={displayAvatar} 
                  alt="Profile Sales" 
                  className="w-full h-full object-cover"
                />
              ) : (
                <User className="w-12 h-12 text-slate-400 dark:text-slate-500" />
              )}
            </div>
            <h3 className="text-base font-bold text-blue-900 dark:text-blue-100 mb-1 uppercase px-2 w-full truncate">
              {displayName}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 w-full truncate px-2" title={displayEmail}>
              {displayEmail}
            </p>
            {/* Badge Role Sales */}
            <span className="mt-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-medium bg-blue-100 dark:bg-blue-900/50 text-blue-800 dark:text-blue-200">
              Sales Agent
            </span>
          </div>
        </div>

        {/* Navigation - Flex 1 agar mengisi ruang kosong */}
        <nav className="px-3 space-y-6 mb-4 flex-1 overflow-y-auto custom-scrollbar">
          {navigationGroups.map((group, idx) => (
            <div key={idx}>
              <h3 className="px-4 text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-2">
                {group.category}
              </h3>
              <div className="space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = location.pathname.startsWith(item.path);
                  return (
                    <Link
                      key={item.id}
                      to={item.path}
                      onClick={() => setSidebarOpen(false)}
                      className={`flex items-center gap-3 px-4 py-2.5 rounded-lg transition-all duration-200 group ${
                        isActive 
                          ? 'text-white shadow-md' 
                          : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 hover:text-slate-900 dark:hover:text-white'
                      }`}
                      style={isActive ? { backgroundColor: '#184b86' } : {}}
                    >
                      <Icon className={`w-5 h-5 ${isActive ? 'text-white' : 'text-slate-500 dark:text-slate-400 group-hover:text-slate-700 dark:group-hover:text-white'}`} />
                      <span className="font-medium text-sm">{item.label}</span>
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Logout Button (Sticky Bottom) */}
        <div className="p-4 bg-white dark:bg-slate-800 border-t border-slate-100 dark:border-slate-700 shrink-0">
          <button 
            onClick={handleLogoutClick}
            className="flex items-center justify-center gap-3 w-full px-4 py-3 bg-white dark:bg-slate-700 text-blue-900 dark:text-blue-100 border-2 border-blue-900 dark:border-blue-500 rounded-lg hover:bg-blue-50 dark:hover:bg-slate-600 transition-all duration-200 font-medium"
          >
            <LogOut className="w-5 h-5" />
            <span className="text-sm">Keluar</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col lg:ml-64 min-w-0 max-w-full">
        {/* Mobile Header */}
        <header className="lg:hidden bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 sticky top-0 z-40 shadow-sm transition-colors duration-300 h-16 flex items-center justify-between px-4">
          <button
            onClick={() => setSidebarOpen(true)}
            className="text-slate-600 dark:text-slate-200 hover:text-slate-900 dark:hover:text-white shrink-0"
          >
            <Menu className="w-6 h-6" />
          </button>
          <div className="flex items-center gap-2 min-w-0">
            <h2 className="text-xl  font-bold italic mb-2 text-center sm:text-left text-[#184b86] dark:text-white transition-colors truncate">LeadsUp</h2>
          </div>
          <div className="w-6 shrink-0" />
        </header>

        {/* Main Content Area - Native Scroll */}
        <main className="flex-1 overflow-auto bg-slate-50 dark:bg-slate-900 transition-colors duration-300 max-w-full">
          <Outlet />
        </main>
      </div>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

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
  );
};

export default Layout;