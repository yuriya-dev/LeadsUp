import React, { useState, useEffect } from 'react';
import { Search, UserPlus, Trash2, Shield, Mail, Calendar, Loader2, Edit2, User } from 'lucide-react';
import { Helmet } from 'react-helmet-async';

import userService from '../../services/userService';
import Toast from '../../components/Toast';
import AddUserModal from '../../components/modal/AddUserModal';
import EditUserModal from '../../components/modal/EditUserModal';
import ConfirmationModal from '../../components/modal/ConfirmationModal';
import { useAuth } from '../../context/AuthContext'; // Import AuthContext

const UserManagementPage = () => {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [showToast, setShowToast] = useState(false);
  const [toastMsg, setToastMsg] = useState('');
  
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);

  const [deleteModal, setDeleteModal] = useState({
    isOpen: false,
    userId: null,
    isDeleting: false
  });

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

  const handleDeleteClick = (id) => {
    if (currentUser && currentUser.id === id) {
      alert("Anda tidak dapat menghapus akun Anda sendiri.");
      return;
    }

    setDeleteModal({
      isOpen: true,
      userId: id,
      isDeleting: false
    });
  };

  const handleConfirmDelete = async () => {
    if (!deleteModal.userId) return;

    setDeleteModal(prev => ({ ...prev, isDeleting: true }));

    try {
      await userService.deleteUser(deleteModal.userId);
      setToastMsg('User berhasil dihapus');
      setShowToast(true);
      fetchUsers();
      setDeleteModal({ isOpen: false, userId: null, isDeleting: false });
    } catch (error) {
      alert('Gagal menghapus user: ' + (error.response?.data?.message || error.message));
      setDeleteModal(prev => ({ ...prev, isDeleting: false }));
    }
  };

  const filteredUsers = users.filter(u => 
    (u.name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
    (u.email || '').toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Helper untuk Warna Role Badge
  const getRoleBadgeStyle = (role) => {
    switch (role) {
      case 'admin':
        return 'bg-purple-50 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 border-purple-200 dark:border-purple-800';
      default: 
        return 'bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800';
    }
  };

  const formatRoleName = (role) => {
      return role ? role.toUpperCase() : 'SALES';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800 transition-colors duration-300">
      <Helmet>
        <title>User Management | Bank Portal</title>
      </Helmet>
      
      <div className="responsive-container p-3 sm:p-6 max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
          <div className="mb-4 sm:mb-8 pb-3 sm:pb-4 border-b border-slate-200 dark:border-slate-700">
            <h1 className="text-xl sm:text-2xl md:text-3xl font-bold mb-2 text-center sm:text-left text-[#184b86] dark:text-white transition-colors">Data Sales Team</h1>
            <p className="text-slate-500 dark:text-slate-400 mt-1">Kelola akses dan anggota tim sales</p>
          </div>
          <button 
              onClick={() => setIsAddModalOpen(true)} 
              className="flex items-center gap-2 px-4 py-2.5 text-white rounded-lg shadow-sm transition-colors font-medium text-sm bg-[#184b86] hover:bg-[#0f3a6b]"
          >
            <UserPlus className="w-4 h-4" />
            Tambah Sales Baru
          </button>
        </div>

        <div className="bg-white dark:bg-slate-800 p-4 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm mb-6 flex flex-col sm:flex-row gap-4 transition-colors">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
            <input 
              type="text" 
              placeholder="Cari nama atau email..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm bg-white dark:bg-slate-900 text-slate-900 dark:text-white placeholder-slate-400"
            />
          </div>
          <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-700/50 px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700">
            <span className="font-bold text-slate-900 dark:text-white">{filteredUsers.length}</span> User Total
          </div>
        </div>

        <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl shadow-sm overflow-hidden transition-colors">
          {isLoading ? (
            <div className="p-12 flex justify-center"><Loader2 className="w-8 h-8 animate-spin text-blue-600"/></div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-slate-50 dark:bg-slate-700/50 border-b border-slate-200 dark:border-slate-700">
                  <tr>
                    <th className="px-6 py-4 text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase">Nama User</th>
                    <th className="px-6 py-4 text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase">Role</th>
                    <th className="px-6 py-4 text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase">Tanggal Bergabung</th>
                    <th className="px-6 py-4 text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                  {filteredUsers.map((user) => {
                    const isSelf = currentUser && currentUser.id === user.id;

                    return (
                    <tr key={user.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 font-bold border border-slate-200 dark:border-slate-600 overflow-hidden">
                            {user.avatar_url ? (
                              <img src={user.avatar_url} alt={user.name} className="w-full h-full object-cover" />
                            ) : (
                              user.name ? user.name.charAt(0).toUpperCase() : <User className="w-5 h-5" />
                            )}
                          </div>
                          <div>
                            <p className="font-medium text-slate-900 dark:text-white">
                              {user.name || 'Tanpa Nama'} {isSelf && <span className="text-xs text-blue-500 dark:text-blue-400 ml-1">(Anda)</span>}
                            </p>
                            <div className="flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                              <Mail className="w-3 h-3" /> {user.email}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${getRoleBadgeStyle(user.role)}`}>
                          <Shield className="w-3 h-3" />
                          {formatRoleName(user.role)}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-600 dark:text-slate-400">
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4 text-slate-400 dark:text-slate-500" />
                          {new Date(user.created_at).toLocaleDateString('id-ID', { dateStyle: 'medium' })}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button 
                            onClick={() => handleEdit(user)}
                            className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/30 dark:hover:text-blue-400 rounded-lg transition-colors"
                            title="Edit User"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          
                          {/* Disable delete button if it's the current user */}
                          <button 
                            onClick={() => handleDeleteClick(user.id)}
                            disabled={isSelf}
                            className={`p-2 rounded-lg transition-colors ${
                                isSelf 
                                ? 'text-slate-300 dark:text-slate-600 cursor-not-allowed' 
                                : 'text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30 dark:hover:text-red-400'
                            }`}
                            title={isSelf ? "Anda tidak dapat menghapus akun sendiri" : "Hapus User"}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )})}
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

        {/* Modal Edit */}
        <EditUserModal 
          isOpen={isEditModalOpen}
          onClose={() => setIsEditModalOpen(false)}
          user={selectedUser}
          onSaveSuccess={handleUserUpdated}
        />
        
        <ConfirmationModal
          isOpen={deleteModal.isOpen}
          onClose={() => setDeleteModal({ ...deleteModal, isOpen: false })}
          onConfirm={handleConfirmDelete}
          title="Hapus User?"
          message="Tindakan ini akan menghapus akun user secara permanen. Akses mereka akan dicabut dan leads akan di-unassign."
          type="danger"
          confirmLabel="Ya, Hapus"
          isLoading={deleteModal.isDeleting}
        />
      </div>
    </div>
  );
};

export default UserManagementPage;