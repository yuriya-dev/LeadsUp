import React, { useState, useEffect, useRef } from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Users, 
  Database, 
  BarChart3, 
  FileText,
  Settings, 
  LogOut,
  Menu,
  X,
  Building2,
  User,
  MessageCircle
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

import ConfirmationModal from './modal/ConfirmationModal';

import logoLight from '../assets/logo-light.png';
import logoDark from '../assets/logo-dark.png';

const AdminLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const { logout, user } = useAuth();
  const { darkMode } = useTheme();
  
  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  
  const mainContentRef = useRef(null);

  // Data Admin (Dinamis)
  const displayName = user?.user_metadata?.full_name || 'Admin System';
  const displayEmail = user?.email || 'admin@bank.com';
  const displayAvatar = user?.user_metadata?.avatar_url || null;

  const userRole = user?.user_metadata?.role || 'admin';
  const roleLabel = userRole === 'super_admin' ? 'Super Administrator' : 'Administrator';
  const roleBadgeColor = userRole === 'super_admin' 
    ? 'bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-200' 
    : 'bg-purple-100 text-purple-800 dark:bg-purple-900/50 dark:text-purple-200';

  useEffect(() => {
    if (mainContentRef.current) {
      mainContentRef.current.scrollTop = 0;
    }
  }, [location.pathname]);

  const handleLogoutClick = () => setIsLogoutModalOpen(true);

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

  // --- MENU ADMIN ---
  const navigationItems = [
    { category: 'Utama', items: [
        { id: 'dashboard', label: 'Ringkasan', icon: LayoutDashboard, path: '/admin/dashboard' },
    ]},
    { category: 'Manajemen', items: [
        { id: 'users', label: 'Data Sales', icon: Users, path: '/admin/users' },
        { id: 'leads-pool', label: 'Distribusi Leads', icon: Database, path: '/admin/leads-distribution' },
        { id: 'credits', label: 'Pengajuan Kredit', icon: FileText, path: '/admin/kredit' },
        { id: 'broadcast', label: 'WA Broadcast', icon: MessageCircle, path: '/admin/broadcast' },
    ]},
    { category: 'Laporan', items: [
        { id: 'performance', label: 'Performa Tim', icon: BarChart3, path: '/admin/performance' },
        { id: 'audit', label: 'Audit Log', icon: FileText, path: '/admin/audit-logs' },
    ]},
    { category: 'System', items: [
        { id: 'settings', label: 'Pengaturan', icon: Settings, path: '/admin/settings' },
    ]}
  ];

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50 dark:bg-slate-900 transition-colors duration-300 max-w-full">
      
      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-50 w-64 bg-white dark:bg-slate-800 dark:border-r dark:border-slate-700 shadow-xl transform transition-transform duration-300 lg:translate-x-0 overflow-y-auto ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        
        {/* Logo Dynamic */}
        <div className="py-4">
          <div className="flex items-center justify-center">
            <img 
              src={darkMode ? logoDark : logoLight} 
              alt="Bank Portal Logo" 
              className="h-12 w-auto object-contain"
            />
            <button
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden absolute right-4 top-4 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Garis Pemisah */}
        <div className="px-6">
          <div className="border-t border-slate-200 dark:border-slate-700"></div>
        </div>

        {/* Profile Admin */}
        <div className="px-6 py-6">
          <div className="flex flex-col items-center text-center">
            <div className="w-24 h-24 rounded-full overflow-hidden mb-4 border-2 border-slate-100 dark:border-slate-600 shadow-sm bg-slate-100 dark:bg-slate-700 flex items-center justify-center">
               {displayAvatar ? (
                <img src={displayAvatar} alt="Profile" className="w-full h-full object-cover" />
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
            <span className={`mt-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-medium ${roleBadgeColor}`}>
              {roleLabel}
            </span>
          </div>
        </div>

        {/* Navigation */}
        <nav className="px-3 space-y-6 mb-20">
          {navigationItems.map((group, idx) => (
            <div key={idx}>
              {/* Kategori Menu Kecil */}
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
                      {/* Icon color */}
                      <Icon className={`w-5 h-5 ${isActive ? 'text-white' : 'text-slate-500 dark:text-slate-400 group-hover:text-slate-700 dark:group-hover:text-white'}`} />
                      <span className="font-medium text-sm">{item.label}</span>
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Logout Button */}
        <div className="absolute bottom-0 left-0 right-0 p-4 bg-white dark:bg-slate-800 border-t border-slate-100 dark:border-slate-700">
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
            <button onClick={() => setSidebarOpen(true)} className="text-slate-600 dark:text-slate-200 hover:text-slate-900 dark:hover:text-white"><Menu className="w-6 h-6" /></button>
            <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0" style={{ backgroundColor: '#184b86' }}>
                    <Building2 className="w-4 h-4 text-white" />
                </div>
                <h2 className="text-sm sm:text-base font-bold text-slate-800 dark:text-white truncate">Admin Panel</h2>
            </div>
            <div className="w-6" />
        </header>

        {/* Main content background */}
        <main ref={mainContentRef} className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800 transition-colors duration-300">
          <Outlet />
        </main>
      </div>

      {sidebarOpen && <div className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden" onClick={() => setSidebarOpen(false)} />}
      
      <ConfirmationModal
        isOpen={isLogoutModalOpen}
        onClose={() => setIsLogoutModalOpen(false)}
        onConfirm={handleConfirmLogout}
        title="Konfirmasi Keluar"
        message="Apakah Anda yakin ingin keluar dari panel admin?"
        type="danger"
        confirmLabel="Keluar"
        isLoading={isLoggingOut}
      />
    </div>
  );
};

export default AdminLayout;