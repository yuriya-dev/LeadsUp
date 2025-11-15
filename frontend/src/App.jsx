import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Sidebar from './components/Sidebar';

const Dashboard = () => <h2 className="text-3xl font-bold">Dashboard Content</h2>;
const Nasabah = () => <h2 className="text-3xl font-bold">Nasabah Content</h2>;
const Laporan = () => <h2 className="text-3xl font-bold">Laporan Content</h2>;
const Settings = () => <h2 className="text-3xl font-bold">Settings Content</h2>;
const Logout = () => <h2 className="text-3xl font-bold">Logout Page</h2>;

function App() {
  return (
    <div className="flex h-screen bg-gray-100">
      <Sidebar />
      
      <main className="flex-1 p-8 overflow-y-auto">
        <Routes>
          <Route path="/" element={<Navigate to="/dashboard" />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/nasabah" element={<Nasabah />} />
          <Route path="/laporan" element={<Laporan />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/logout" element={<Logout />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;