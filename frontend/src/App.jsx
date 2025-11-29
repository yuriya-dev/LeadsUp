import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';

// Components
import Layout from './components/Layout';
import AdminLayout from './components/AdminLayout';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { Loader2 } from 'lucide-react';

// Pages
import CreditHistoryPage from './pages/CreditHistoryPage';

// Pages - Sales
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/sales/DashboardPage';
import NasabahPage from './pages/sales/NasabahPage';
import AnalyticsPage from './pages/sales/AnalyticsPage';
import SettingsPage from './pages/SettingsPage';
import FormKreditPage from './pages/sales/FormKreditPage';
import ArchivedLeadsPage from './pages/ArchivedLeadsPage';

// Pages - Admin
import UserManagementPage from './pages/admin/UserManagementPage';
import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import LeadDistributionPage from './pages/admin/LeadDistributionPage';
import AdminPerformancePage from './pages/admin/AdminPerformancePage';
import AuditLogPage from './pages/admin/AuditLogPage';
import BroadcastPage from './pages/admin/BroadcastPage';

// --- COMPONENTS UTILS ---
const FullScreenLoader = () => (
  <div className="min-h-screen flex items-center justify-center bg-slate-50">
    <Loader2 className="w-10 h-10 animate-spin text-blue-600" />
  </div>
);

// 1. Sales Route (KHUSUS SALES)
const SalesRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <FullScreenLoader />;
  if (!user) return <Navigate to="/login" replace />;

  const role = user.user_metadata?.role;
  if (role === 'admin' || role === 'super_admin') {
    return <Navigate to="/admin/dashboard" replace />;
  }
  
  return children;
};

// 2. Admin Route (ADMIN & SUPER ADMIN)
const AdminRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <FullScreenLoader />;
  if (!user) return <Navigate to="/login" replace />;
  
  const role = user.user_metadata?.role;
  if (role !== 'admin' && role !== 'super_admin') {
    return <Navigate to="/dashboard" replace />;
  }
  
  return children;
};

const PublicRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <FullScreenLoader />;
  
  if (user) {
    const role = user.user_metadata?.role;
    if (role === 'admin' || role === 'super_admin') return <Navigate to="/admin/dashboard" replace />;
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

function AppRoutes() {
  return (
    <Routes>
      {/* --- PUBLIC --- */}
      <Route 
        path="/login" 
        element={
          <PublicRoute>
            <LoginPage />
          </PublicRoute>
        } 
      />

      {/* --- SALES ROUTES (Dilindungi SalesRoute) --- */}
      <Route
        path="/"
        element={
          <SalesRoute>
            <Layout />
          </SalesRoute>
        }
      >
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<DashboardPage />} />
        <Route path="nasabah" element={<NasabahPage />} />
        <Route path="arsip" element={<ArchivedLeadsPage />} />
        <Route path="analytics" element={<AnalyticsPage />} />
        <Route path="kredit" element={<CreditHistoryPage />} />
        <Route path="settings" element={<SettingsPage />} />
        <Route path="form-kredit/:nasabahId?" element={<FormKreditPage />} />
      </Route>

      {/* --- ADMIN ROUTES (Dilindungi AdminRoute) --- */}
      <Route
        path="/admin"
        element={
          <AdminRoute>
             <AdminLayout />
          </AdminRoute>
        }
      >
        <Route index element={<Navigate to="/admin/dashboard" replace />} />
        <Route path="dashboard" element={<AdminDashboardPage />} />
        <Route path="users" element={<UserManagementPage />} />
        <Route path="leads-distribution" element={<LeadDistributionPage />} />
        <Route path="kredit" element={<CreditHistoryPage />} />
        <Route path="performance" element={<AdminPerformancePage />} />
        <Route path="audit-logs" element={<AuditLogPage />} />
        <Route path="settings" element={<SettingsPage />} />
        <Route path="arsip" element={<ArchivedLeadsPage />} />
        <Route path="broadcast" element={<BroadcastPage />} />
        
        <Route path="*" element={<div className="p-8 text-slate-500 dark:text-slate-400">Halaman Tidak Ditemukan</div>} />
      </Route>

      {/* Catch All - 404 */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

function App() {
  return (
    <HelmetProvider>
      <AuthProvider>
        <ThemeProvider>
          <Router future={{ v7_relativeSplatPath: true }}>
            <AppRoutes />
          </Router>
        </ThemeProvider>
      </AuthProvider>
    </HelmetProvider>
  );
}

export default App;