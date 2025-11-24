import React, { useState, useEffect, useRef } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Users, 
  BarChart3, 
  Settings, 
  LogOut,
  Menu,
  X,
  Building2,
  User // [BARU] Import icon User
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import ConfirmationModal from './modal/ConfirmationModal'; 

const Layout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  // Ambil objek 'user' dari context
  const { logout, user } = useAuth();
  
  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  
  const mainContentRef = useRef(null);

  // --- LOGIKA DATA USER DINAMIS ---
  // Ambil data dari metadata Supabase Auth
  const displayName = user?.user_metadata?.full_name || 'Sales User';
  const displayEmail = user?.email || 'sales@bank.com';
  // Gunakan avatar dari metadata jika ada, set null jika tidak ada (agar fallback ke icon)
  const displayAvatar = user?.user_metadata?.avatar_url || null;

  useEffect(() => {
    if (mainContentRef.current) {
      mainContentRef.current.scrollTop = 0;
    }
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

  const navigationItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, path: '/dashboard' },
    { id: 'nasabah', label: 'Leads', icon: Users, path: '/nasabah' },
    { id: 'analytics', label: 'Analytics', icon: BarChart3, path: '/analytics' },
    { id: 'settings', label: 'Settings', icon: Settings, path: '/settings' },
  ];

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50 max-w-full">
      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-50 w-64 bg-white shadow-xl transform transition-transform duration-300 lg:translate-x-0 overflow-y-auto ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        {/* Logo BCA */}
        <div className="py-4">
          <div className="flex items-center justify-center">
            <img 
              src="https://jasalogocepat.com/wp-content/uploads/2023/09/Logo-Bank-BCA-PNG-Transparan-jasalogocepat-1024x335.png" 
              alt="BCA Logo" 
              className="h-12 w-auto object-contain"
            />
            <button
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden absolute right-4 top-4 text-slate-500 hover:text-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="px-6">
          <div className="border-t border-slate-200"></div>
        </div>

        {/* Profile Sales Section (DINAMIS) */}
        <div className="px-6 py-6">
          <div className="flex flex-col items-center text-center">
            {/* Container Foto Profil */}
            <div className="w-24 h-24 rounded-full overflow-hidden mb-4 border-2 border-slate-100 shadow-sm bg-slate-100 flex items-center justify-center">
              {displayAvatar ? (
                <img 
                  src={displayAvatar} 
                  alt="Profile Sales" 
                  className="w-full h-full object-cover"
                />
              ) : (
                <User className="w-12 h-12 text-slate-400" />
              )}
            </div>
            
            {/* Nama dari Database */}
            <h3 className="text-base font-bold text-blue-900 mb-1 uppercase px-2 w-full truncate">
              {displayName}
            </h3>
            {/* Email dari Database */}
            <p className="text-xs text-slate-500 w-full truncate px-2" title={displayEmail}>
              {displayEmail}
            </p>
          </div>
        </div>

        <nav className="px-3 space-y-1">
          {navigationItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname.startsWith(item.path);
            return (
              <Link
                key={item.id}
                to={item.path}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 group ${
                  isActive 
                    ? 'text-white shadow-md' 
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
                style={isActive ? { backgroundColor: '#184b86' } : {}}
              >
                <Icon className={`w-5 h-5 ${isActive ? 'text-white' : 'text-slate-500 group-hover:text-slate-700'}`} />
                <span className="font-medium text-sm">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="absolute bottom-0 left-0 right-0 p-4">
          <button 
            onClick={handleLogoutClick}
            className="flex items-center justify-center gap-3 w-full px-4 py-3 bg-white text-blue-900 border-2 border-blue-900 rounded-lg hover:bg-blue-50 transition-all duration-200 font-medium"
          >
            <LogOut className="w-5 h-5" />
            <span className="text-sm">Keluar</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col lg:ml-64 min-w-0 max-w-full">
        <header className="lg:hidden bg-white border-b border-slate-200 sticky top-0 z-40 shadow-sm">
          <div className="flex items-center justify-between h-16 px-3 sm:px-4">
            <button
              onClick={() => setSidebarOpen(true)}
              className="text-slate-600 hover:text-slate-900 shrink-0"
            >
              <Menu className="w-5 h-5 sm:w-6 sm:h-6" />
            </button>
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0" style={{ backgroundColor: '#184b86' }}>
                <Building2 className="w-4 h-4 text-white" />
              </div>
              <h2 className="text-sm sm:text-base font-bold text-slate-800 truncate">Bank Portal</h2>
            </div>
            <div className="w-5 sm:w-6 shrink-0" />
          </div>
        </header>

        <main 
          ref={mainContentRef}
          className="flex-1 overflow-auto bg-slate-50 max-w-full"
        >
          <Outlet />
        </main>
      </div>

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