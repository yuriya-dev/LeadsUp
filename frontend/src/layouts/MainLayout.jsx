// src/layouts/MainLayout.jsx (Versi Mock)
import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth'; // Hook mock kita
import Sidebar from '../components/Sidebar';

const MainLayout = () => {
  const { isAuthenticated } = useAuth(); // Gunakan status mock

  // 1. Jika BELUM login (false), lempar ke halaman /login
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // 2. Jika SUDAH login (true), tampilkan layout dengan Sidebar
  return (
    <div className="flex h-screen bg-gray-100">
      <Sidebar />
      <main className="flex-1 p-8 overflow-y-auto">
        <Outlet />
      </main>
    </div>
  );
};

export default MainLayout;