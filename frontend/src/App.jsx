import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

// Components
import Layout from './components/Layout';
import AdminLayout from './components/AdminLayout';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Loader2 } from 'lucide-react';

// Pages - Sales
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/sales/DashboardPage';
import NasabahPage from './pages/sales/NasabahPage';
import NasabahDetailPage from './pages/sales/NasabahDetailPage';
import AnalyticsPage from './pages/sales/AnalyticsPage';
import SettingsPage from './pages/SettingsPage';
import FormKreditPage from './pages/FormKreditPage';
import ArchivedLeadsPage from './pages/sales/ArchivedLeadsPage';

// Pages - Admin
import UserManagementPage from './pages/admin/UserManagementPage';
import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import LeadDistributionPage from './pages/admin/LeadDistributionPage';
import AdminPerformancePage from './pages/admin/AdminPerformancePage';
import AuditLogPage from './pages/admin/AuditLogPage';

// --- COMPONENTS UTILS ---

const FullScreenLoader = () => (
  <div className="min-h-screen flex items-center justify-center bg-slate-50">
    <Loader2 className="w-10 h-10 animate-spin text-blue-600" />
  </div>
);

// 1. Protected Route (Untuk Sales & Umum)
const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();
  
  if (loading) return <FullScreenLoader />;
  if (!user) return <Navigate to="/login" replace />;
  
  return children;
};

// 2. Admin Route (KHUSUS ADMIN)
const AdminRoute = ({ children }) => {
  const { user, loading } = useAuth();
  
  if (loading) return <FullScreenLoader />;
  
  // Cek login
  if (!user) return <Navigate to="/login" replace />;

  // Cek Role (pastikan metadata role ada di Supabase)
  const role = user.user_metadata?.role;
  if (role !== 'admin') {
    // Jika bukan admin, tendang ke dashboard sales
    return <Navigate to="/dashboard" replace />;
  }
  
  return children;
};

// 3. Public Route (Login)
const PublicRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) return <FullScreenLoader />;
  if (user) {
    // Redirect sesuai role saat sudah login
    const role = user.user_metadata?.role;
    if (role === 'admin') return <Navigate to="/admin/dashboard" replace />;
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

      {/* --- SALES / USER ROUTES --- */}
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<DashboardPage />} />
        <Route path="nasabah" element={<NasabahPage />} />
        <Route path="nasabah/:id" element={<NasabahDetailPage />} />
        <Route path="arsip" element={<ArchivedLeadsPage />} />
        <Route path="analytics" element={<AnalyticsPage />} />
        <Route path="settings" element={<SettingsPage />} />
        <Route path="form-kredit/:nasabahId?" element={<FormKreditPage />} />
      </Route>

      {/* --- ADMIN ROUTES --- */}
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
        <Route path="performance" element={<AdminPerformancePage />} />
        <Route path="audit-logs" element={<AuditLogPage />} />
        <Route path="settings" element={<SettingsPage />} />
      </Route>

      {/* Catch All - 404 */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <AppRoutes />
      </Router>
    </AuthProvider>
  );
}

export default App;