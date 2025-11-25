import React, { useState, useEffect } from 'react';
import { Search, UserPlus, Trash2, Shield, Mail, Calendar, Loader2, Edit2, User } from 'lucide-react';
import { Helmet } from 'react-helmet-async';

import userService from '../../services/userService';
import Toast from '../../components/Toast';
import AddUserModal from '../../components/modal/AddUserModal';
import EditUserModal from '../../components/modal/EditUserModal';

const UserManagementPage = () => {
  const [users, setUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [showToast, setShowToast] = useState(false);
  const [toastMsg, setToastMsg] = useState('');
  
  // Modal State
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);

  const fetchUsers = async () => {
    try {
      setIsLoading(true);
      const data = await userService.getAllUsers();
      setUsers(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Gagal load users:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleUserCreated = () => {
    setToastMsg("User berhasil ditambahkan!");
    setShowToast(true);
    fetchUsers();
  };

  const handleUserUpdated = () => {
    setToastMsg("Data user berhasil diperbarui!");
    setShowToast(true);
    fetchUsers();
  };

  const handleEdit = (user) => {
    setSelectedUser(user);
    setIsEditModalOpen(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Hapus user ini? Akses mereka akan dicabut dan leads akan di-unassign.')) {
      try {
        await userService.deleteUser(id);
        setToastMsg('User berhasil dihapus');
        setShowToast(true);
        fetchUsers();
      } catch (error) {
        alert('Gagal menghapus user: ' + (error.response?.data?.message || error.message));
      }
    }
  };

  const filteredUsers = users.filter(u => 
    (u.name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
    (u.email || '').toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="responsive-container p-3 sm:p-6 max-w-7xl mx-auto">
      <Helmet>
        <title>User Management | Bank Portal</title>
      </Helmet>
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800" style={{ color: '#184b86' }}>Data Sales Team</h1>
          <p className="text-slate-500 mt-1">Kelola akses dan anggota tim sales</p>
        </div>
        <button 
            onClick={() => setIsAddModalOpen(true)} 
            className="flex items-center gap-2 px-4 py-2.5 text-white rounded-lg shadow-sm transition-colors font-medium text-sm"
            style={{ backgroundColor: '#184b86' }}
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#0f3a6b'}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#184b86'}
        >
          <UserPlus className="w-4 h-4" />
          Tambah Sales Baru
        </button>
      </div>

      {/* Filters & Search */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm mb-6 flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
          <input 
            type="text" 
            placeholder="Cari nama atau email..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
          />
        </div>
        <div className="flex items-center gap-2 text-sm text-slate-500 bg-slate-50 px-4 py-2 rounded-lg border border-slate-200">
          <span className="font-bold text-slate-900">{filteredUsers.length}</span> User Total
        </div>
      </div>

      {/* Table */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
        {isLoading ? (
          <div className="p-12 flex justify-center"><Loader2 className="w-8 h-8 animate-spin text-blue-600"/></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="px-6 py-4 text-xs font-semibold text-slate-600 uppercase">Nama User</th>
                  <th className="px-6 py-4 text-xs font-semibold text-slate-600 uppercase">Role</th>
                  <th className="px-6 py-4 text-xs font-semibold text-slate-600 uppercase">Tanggal Bergabung</th>
                  <th className="px-6 py-4 text-xs font-semibold text-slate-600 uppercase text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {filteredUsers.map((user) => (
                  <tr key={user.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 font-bold border border-slate-200 overflow-hidden">
                          {user.avatar_url ? (
                            <img src={user.avatar_url} alt={user.name} className="w-full h-full object-cover" />
                          ) : (
                            user.name ? user.name.charAt(0).toUpperCase() : <User className="w-5 h-5" />
                          )}
                        </div>
                        <div>
                          <p className="font-medium text-slate-900">{user.name || 'Tanpa Nama'}</p>
                          <div className="flex items-center gap-1 text-xs text-slate-500 mt-0.5">
                            <Mail className="w-3 h-3" /> {user.email}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${
                        user.role === 'admin' 
                          ? 'bg-purple-50 text-purple-700 border-purple-200' 
                          : 'bg-blue-50 text-blue-700 border-blue-200'
                      }`}>
                        <Shield className="w-3 h-3" />
                        {user.role ? user.role.toUpperCase() : 'SALES'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-600">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-slate-400" />
                        {new Date(user.created_at).toLocaleDateString('id-ID', { dateStyle: 'medium' })}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button 
                          onClick={() => handleEdit(user)}
                          className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                          title="Edit User"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => handleDelete(user.id)}
                          className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          title="Hapus User"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Toast 
        isVisible={showToast} 
        message={toastMsg} 
        onClose={() => setShowToast(false)} 
      />

      <AddUserModal 
        isOpen={isAddModalOpen} 
        onClose={() => setIsAddModalOpen(false)}
        onSaveSuccess={handleUserCreated}
      />

      {/* [BARU] Modal Edit */}
      <EditUserModal 
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        user={selectedUser}
        onSaveSuccess={handleUserUpdated}
      />
    </div>
  );
};

export default UserManagementPage;