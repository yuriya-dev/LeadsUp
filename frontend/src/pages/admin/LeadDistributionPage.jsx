import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, UserPlus, Filter, Users, CheckSquare, Square, Loader2, UploadCloud, Zap, Archive } from 'lucide-react';
import { Helmet } from 'react-helmet-async';

import leadService from '../../services/leadService';
import userService from '../../services/userService';
import Toast from '../../components/Toast';
import ImportLeadsModal from '../../components/modal/ImportLeadsModal'; 
import ConfirmationModal from '../../components/modal/ConfirmationModal';

const LeadDistributionPage = () => {
  const navigate = useNavigate();
  const [leads, setLeads] = useState([]);
  const [salesAgents, setSalesAgents] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isAssigning, setIsAssigning] = useState(false);
  
  const [filterStatus, setFilterStatus] = useState('unassigned');
  const [searchQuery, setSearchQuery] = useState('');
  
  const [selectedLeads, setSelectedLeads] = useState([]);
  const [selectedSales, setSelectedSales] = useState('');
  
  const [showToast, setShowToast] = useState(false);
  const [toastMsg, setToastMsg] = useState('');

  // State Modal Import
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  
  // State Modal Konfirmasi
  const [confirmModal, setConfirmModal] = useState({
    isOpen: false,
    isLoading: false,
    title: '',
    message: '',
    type: 'neutral',
    action: null,
    confirmLabel: 'Ya, Lanjutkan'
  });

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const results = await Promise.allSettled([
        leadService.getAllLeads(),
        userService.getAllUsers()
      ]);
      
      if (results[0].status === 'fulfilled') {
        setLeads(Array.isArray(results[0].value) ? results[0].value : []);
      }

      if (results[1].status === 'fulfilled') {
        const usersData = results[1].value;
        const agents = Array.isArray(usersData) ? usersData.filter(u => (u.role || '').toLowerCase() === 'sales') : [];
        setSalesAgents(agents);
      }
      
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleImportSuccess = () => {
      setToastMsg("Leads berhasil diimport!");
      setShowToast(true);
      fetchData();
  };

  const filteredLeads = leads.filter(lead => {
    const matchesSearch = (lead.nama || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
                          (lead.pekerjaan || '').toLowerCase().includes(searchQuery.toLowerCase());
    
    let matchesStatus = true;
    if (filterStatus === 'unassigned') {
      matchesStatus = !lead.assigned_to; 
    } else if (filterStatus === 'assigned') {
      matchesStatus = !!lead.assigned_to;
    }
    
    return matchesSearch && matchesStatus;
  });

  const handleSelectAll = () => {
    if (selectedLeads.length === filteredLeads.length) {
      setSelectedLeads([]);
    } else {
      setSelectedLeads(filteredLeads.map(l => l.id));
    }
  };

  const handleSelectOne = (id) => {
    if (selectedLeads.includes(id)) {
      setSelectedLeads(selectedLeads.filter(lid => lid !== id));
    } else {
      setSelectedLeads([...selectedLeads, id]);
    }
  };

  // --- Helper Modal Closer ---
  const closeConfirmModal = () => {
    setConfirmModal(prev => ({ ...prev, isOpen: false }));
  };

  // --- Manual Assign ---
  const handleAssign = async () => {
    if (selectedLeads.length === 0) {
      setConfirmModal({
        isOpen: true,
        title: "Peringatan",
        message: "Harap pilih minimal satu lead untuk ditugaskan.",
        type: "neutral",
        confirmLabel: "Mengerti",
        action: closeConfirmModal
      });
      return;
    }
    if (!selectedSales) {
      setConfirmModal({
        isOpen: true,
        title: "Peringatan",
        message: "Harap pilih Sales Agent tujuan terlebih dahulu.",
        type: "neutral",
        confirmLabel: "Mengerti",
        action: closeConfirmModal
      });
      return;
    }

    setIsAssigning(true); 
    try {
      await leadService.assignLeads(selectedLeads, selectedSales);
      setToastMsg(`Berhasil menugaskan ${selectedLeads.length} leads.`);
      setShowToast(true);
      setSelectedLeads([]);
      setSelectedSales('');
      await fetchData(); 
    } catch (error) {
      console.error("Gagal assign:", error);
      alert("Gagal menugaskan leads: " + (error.response?.data?.message || error.message));
    } finally {
      setIsAssigning(false);
    }
  };

  // --- Logic Distribusi Otomatis dengan Modal ---
  
  const openAutoDistributeModal = () => {
    const unassignedCount = leads.filter(l => !l.assigned_to).length;

    if (unassignedCount === 0) {
      // [PERBAIKAN] Menggunakan Modal untuk Info Kosong
      setConfirmModal({
        isOpen: true,
        title: "Info Distribusi",
        message: "Saat ini tidak ada leads yang belum ditugaskan (Unassigned). Semua leads sudah memiliki sales agent.",
        type: "neutral",
        confirmLabel: "Tutup",
        action: closeConfirmModal
      });
      return;
    }

    setConfirmModal({
      isOpen: true,
      isLoading: false,
      title: "Konfirmasi Distribusi",
      message: `Apakah Anda yakin ingin membagikan ${unassignedCount} leads secara otomatis dan rata kepada ${salesAgents.length} sales agent aktif?`,
      type: "neutral",
      confirmLabel: "Ya, Distribusikan",
      action: handleConfirmAutoDistribute
    });
  };

  const handleConfirmAutoDistribute = async () => {
    setConfirmModal(prev => ({ ...prev, isLoading: true }));
    try {
      const res = await leadService.autoDistributeLeads();
      setToastMsg(res.message || "Distribusi otomatis berhasil.");
      setShowToast(true);
      await fetchData();
      closeConfirmModal();
    } catch (error) {
      console.error("Gagal auto distribute:", error);
      alert("Gagal distribusi otomatis: " + (error.response?.data?.message || error.message));
      setConfirmModal(prev => ({ ...prev, isLoading: false, isOpen: false }));
    }
  };

  const capitalizeFirst = (str) => {
    if (!str) return '-';
    return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
  };

  return (
    <div className="responsive-container p-3 sm:p-6 max-w-7xl mx-auto">
      <Helmet>
        <title>Lead Distribution | Bank Portal</title>
      </Helmet>
      <div className="flex flex-col xl:flex-row justify-between items-start xl:items-center mb-8 gap-4">
        <div>
            <h1 className="text-2xl font-bold text-slate-800" style={{ color: '#184b86' }}>Distribusi Leads</h1>
            <p className="text-slate-500 mt-1">Bagikan leads kepada tim sales untuk ditindaklanjuti</p>
        </div>
        <div className="flex flex-wrap gap-3">
            {/* [PERBAIKAN] Navigasi ke rute Admin Arsip */}
            <button 
                onClick={() => navigate('/admin/arsip')}
                className="flex items-center gap-2 px-4 py-2.5 text-slate-600 bg-white border border-slate-300 rounded-lg shadow-sm hover:bg-slate-50 transition-colors font-medium text-sm"
            >
                <Archive className="w-4 h-4" />
                Lihat Arsip
            </button>

            <button 
                onClick={openAutoDistributeModal}
                disabled={isAssigning}
                className="flex items-center gap-2 px-4 py-2.5 text-slate-700 bg-white border border-slate-300 rounded-lg shadow-sm hover:bg-slate-50 transition-colors font-medium text-sm disabled:opacity-50"
            >
                {isAssigning ? <Loader2 className="w-4 h-4 animate-spin" /> : <Zap className="w-4 h-4 text-amber-500" />}
                Distribusi Otomatis
            </button>

            <button 
                onClick={() => setIsImportModalOpen(true)}
                className="flex items-center gap-2 px-4 py-2.5 text-white rounded-lg shadow-sm transition-colors font-medium text-sm"
                style={{ backgroundColor: '#184b86' }}
            >
                <UploadCloud className="w-4 h-4" />
                Import CSV
            </button>
        </div>
      </div>

      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm mb-6">
        <div className="flex flex-col lg:flex-row gap-4 justify-between items-start lg:items-center">
            
            <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto">
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
                    <input 
                        type="text" 
                        placeholder="Cari leads..." 
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-10 pr-4 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent w-full sm:w-64"
                    />
                </div>
                <select 
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value)}
                    className="px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500"
                >
                    <option value="all">Semua Leads</option>
                    <option value="unassigned">Belum Ditugaskan</option>
                    <option value="assigned">Sudah Ditugaskan</option>
                </select>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto items-center bg-slate-50 p-2 rounded-lg border border-slate-100">
                <span className="text-sm text-slate-500 font-medium whitespace-nowrap">
                    {selectedLeads.length} terpilih
                </span>
                <div className="h-4 w-px bg-slate-300 hidden sm:block"></div>
                <select 
                    value={selectedSales}
                    onChange={(e) => setSelectedSales(e.target.value)}
                    className="w-full sm:w-48 px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 bg-white"
                >
                    <option value="">Pilih Sales Agent...</option>
                    {salesAgents.map(agent => (
                        <option key={agent.id} value={agent.id}>{agent.name || agent.email}</option>
                    ))}
                </select>
                <button 
                    onClick={handleAssign}
                    disabled={selectedLeads.length === 0 || !selectedSales || isAssigning}
                    className="flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 shadow-sm transition-colors text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed w-full sm:w-auto"
                >
                    {isAssigning ? <Loader2 className="w-4 h-4 animate-spin" /> : <UserPlus className="w-4 h-4" />}
                    {isAssigning ? 'Memproses...' : 'Tugaskan'}
                </button>
            </div>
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
                            <th className="px-6 py-4 w-12">
                                <button onClick={handleSelectAll} className="flex items-center text-slate-500 hover:text-blue-600">
                                    {selectedLeads.length === filteredLeads.length && filteredLeads.length > 0 ? <CheckSquare className="w-5 h-5 text-blue-600" /> : <Square className="w-5 h-5" />}
                                </button>
                            </th>
                            <th className="px-6 py-4 text-xs font-semibold text-slate-600 uppercase">Nama Nasabah</th>
                            <th className="px-6 py-4 text-xs font-semibold text-slate-600 uppercase">Pekerjaan</th>
                            <th className="px-6 py-4 text-xs font-semibold text-slate-600 uppercase">Domisili</th>
                            <th className="px-6 py-4 text-xs font-semibold text-slate-600 uppercase">Prioritas</th>
                            <th className="px-6 py-4 text-xs font-semibold text-slate-600 uppercase">Assigned To</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                        {filteredLeads.length > 0 ? filteredLeads.map((lead) => {
                            const priorityLower = (lead.prioritas || '').toLowerCase();
                            return (
                            <tr key={lead.id} className={`hover:bg-slate-50 transition-colors ${selectedLeads.includes(lead.id) ? 'bg-blue-50' : ''}`}>
                                <td className="px-6 py-4">
                                    <button onClick={() => handleSelectOne(lead.id)} className="flex items-center text-slate-400 hover:text-blue-600">
                                        {selectedLeads.includes(lead.id) ? <CheckSquare className="w-5 h-5 text-blue-600" /> : <Square className="w-5 h-5" />}
                                    </button>
                                </td>
                                <td className="px-6 py-4">
                                    <p className="font-semibold text-slate-900">{lead.nama}</p>
                                    <p className="text-xs text-slate-500">{lead.telepon}</p>
                                </td>
                                <td className="px-6 py-4 text-sm text-slate-600">{lead.pekerjaan}</td>
                                <td className="px-6 py-4 text-sm text-slate-600">{lead.domisili}</td>
                                <td className="px-6 py-4">
                                    <span className={`inline-flex px-2 py-1 rounded-full text-xs font-semibold border ${
                                        priorityLower === 'high' ? 'bg-rose-100 text-rose-700 border-rose-200' :
                                        priorityLower === 'medium' ? 'bg-amber-100 text-amber-700 border-amber-200' :
                                        'bg-emerald-100 text-emerald-700 border-emerald-200'
                                    }`}>
                                        {capitalizeFirst(lead.prioritas)}
                                    </span>
                                </td>
                                <td className="px-6 py-4 text-sm">
                                    {lead.sales_name && lead.sales_name !== 'Belum Ditugaskan' ? (
                                        <div className="flex items-center gap-2 text-blue-700 bg-blue-50 px-3 py-1 rounded-full w-fit">
                                            <Users className="w-3 h-3" />
                                            <span className="font-medium text-xs">{lead.sales_name}</span>
                                        </div>
                                    ) : (
                                        <span className="text-slate-400 text-xs italic">Belum ada</span>
                                    )}
                                </td>
                            </tr>
                        )}) : (
                            <tr>
                                <td colSpan="6" className="px-6 py-12 text-center text-slate-500">
                                    Tidak ada data leads yang sesuai filter.
                                </td>
                            </tr>
                        )}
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

      <ImportLeadsModal 
        isOpen={isImportModalOpen}
        onClose={() => setIsImportModalOpen(false)}
        onSaveSuccess={handleImportSuccess}
      />
      
      {/* Modal Konfirmasi Universal */}
      <ConfirmationModal
        isOpen={confirmModal.isOpen}
        onClose={closeConfirmModal}
        onConfirm={confirmModal.action}
        title={confirmModal.title}
        message={confirmModal.message}
        type={confirmModal.type}
        confirmLabel={confirmModal.confirmLabel}
        isLoading={confirmModal.isLoading}
      />

    </div>
  );
};

export default LeadDistributionPage;