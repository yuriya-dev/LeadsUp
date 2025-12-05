import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, UserPlus, Filter, Users, CheckSquare, Square, Loader2, UploadCloud, Zap, Archive, ChevronLeft, ChevronRight } from 'lucide-react';
import { Helmet } from 'react-helmet-async';

import leadService from '../../services/leadService';
import userService from '../../services/userService';
import Toast from '../../components/Toast';
import ImportLeadsModal from '../../components/modal/ImportLeadsModal'; 
import ConfirmationModal from '../../components/modal/ConfirmationModal';

const LeadDistributionPage = () => {
  const navigate = useNavigate();
  
  // --- STATE ---
  const [leads, setLeads] = useState([]);
  const [salesAgents, setSalesAgents] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isAssigning, setIsAssigning] = useState(false);
  
  const [filterStatus, setFilterStatus] = useState('unassigned');
  const [searchQuery, setSearchQuery] = useState('');
  
  const [selectedLeads, setSelectedLeads] = useState([]);
  const [selectedSales, setSelectedSales] = useState('');
  
  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 25; 

  const [showToast, setShowToast] = useState(false);
  const [toastMsg, setToastMsg] = useState('');

  // Modal States
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [confirmModal, setConfirmModal] = useState({
    isOpen: false,
    isLoading: false,
    title: '',
    message: '',
    type: 'neutral',
    action: null,
    confirmLabel: 'Ya, Lanjutkan'
  });

  // --- FETCH DATA ---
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

  // Reset ke halaman 1 saat filter berubah
  useEffect(() => {
    setCurrentPage(1);
  }, [filterStatus, searchQuery]);

  // --- HELPERS ---
  const capitalizeFirst = (str) => {
    if (!str) return '-';
    return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
  };

  const handleImportSuccess = () => {
      setToastMsg("Leads berhasil diimport!");
      setShowToast(true);
      fetchData();
  };

  // --- FILTER & SELECTION ---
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

  // Pagination Logic
  const totalPages = Math.ceil(filteredLeads.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedLeads = filteredLeads.slice(startIndex, endIndex);

  const handlePrevPage = () => {
    if (currentPage > 1) setCurrentPage(prev => prev - 1);
  };

  const handleNextPage = () => {
    if (currentPage < totalPages) setCurrentPage(prev => prev + 1);
  };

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

  // --- ACTIONS ---
  const closeConfirmModal = () => {
    setConfirmModal(prev => ({ ...prev, isOpen: false }));
  };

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

  // --- RENDER ---
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800 transition-colors duration-300">
      <Helmet>
        <title>Distribusi Leads | Admin Bank Portal</title>
      </Helmet>

      <div className="responsive-container p-3 sm:p-6 max-w-7xl mx-auto">       
        {/* Header Section */}
        <div className="flex flex-col xl:flex-row justify-between items-start xl:items-center mb-4 sm:mb-8 pb-3 sm:pb-4 border-b border-slate-200 dark:border-slate-700 gap-4">
          <div>
              <h1 className="text-xl sm:text-2xl md:text-3xl font-bold mb-2 text-center sm:text-left text-[#184b86] dark:text-white transition-colors">Distribusi Leads</h1>
              <p className="text-slate-500 dark:text-slate-400 mt-1">Bagikan leads kepada tim sales untuk ditindaklanjuti</p>
          </div>
          <div className="flex flex-wrap gap-3">
              <button 
                  onClick={() => navigate('/admin/arsip')}
                  className="flex items-center gap-2 px-4 py-2.5 text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg shadow-sm hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors font-medium text-sm"
              >
                  <Archive className="w-4 h-4" />
                  Lihat Arsip
              </button>

              <button 
                  onClick={openAutoDistributeModal}
                  disabled={isAssigning}
                  className="flex items-center gap-2 px-4 py-2.5 text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg shadow-sm hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors font-medium text-sm disabled:opacity-50"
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

        {/* Filter & Actions Section */}
        <div className="bg-white dark:bg-slate-800 p-4 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm mb-6 transition-colors">
          <div className="flex flex-col lg:flex-row gap-4 justify-between items-start lg:items-center">
              
              {/* Search & Filter */}
              <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto">
                  <div className="relative">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
                      <input 
                          type="text" 
                          placeholder="Cari leads..." 
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          className="pl-10 pr-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent w-full sm:w-64 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                      />
                  </div>
                  <select 
                      value={filterStatus}
                      onChange={(e) => setFilterStatus(e.target.value)}
                      className="px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                  >
                      <option value="all">Semua Leads</option>
                      <option value="unassigned">Belum Ditugaskan</option>
                      <option value="assigned">Sudah Ditugaskan</option>
                  </select>
              </div>

              {/* Manual Assign Action */}
              <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto items-center bg-slate-50 dark:bg-slate-700/50 p-2 rounded-lg border border-slate-100 dark:border-slate-700">
                  <span className="text-sm text-slate-500 dark:text-slate-400 font-medium whitespace-nowrap px-2">
                      {selectedLeads.length} terpilih
                  </span>
                  <div className="h-4 w-px bg-slate-300 dark:bg-slate-600 hidden sm:block"></div>
                  <select 
                      value={selectedSales}
                      onChange={(e) => setSelectedSales(e.target.value)}
                      className="w-full sm:w-48 px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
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
        <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl shadow-sm overflow-hidden transition-colors">
           {isLoading ? (
              <div className="p-12 flex justify-center"><Loader2 className="w-8 h-8 animate-spin text-blue-600"/></div>
           ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                   <thead className="bg-slate-50 dark:bg-slate-700/50 border-b border-slate-200 dark:border-slate-700">
                      <tr>
                          <th className="px-6 py-4 w-12">
                              <button onClick={handleSelectAll} className="flex items-center text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400">
                                  {selectedLeads.length > 0 && selectedLeads.length === filteredLeads.length ? <CheckSquare className="w-5 h-5 text-blue-600" /> : <Square className="w-5 h-5" />}
                              </button>
                          </th>
                          <th className="px-6 py-4 text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase whitespace-nowrap">Nama Nasabah</th>
                          <th className="px-6 py-4 text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase whitespace-nowrap">Pekerjaan</th>
                          <th className="px-6 py-4 text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase whitespace-nowrap">Domisili</th>
                          <th className="px-6 py-4 text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase whitespace-nowrap">Prioritas</th>
                          <th className="px-6 py-4 text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase whitespace-nowrap">Assigned To</th>
                      </tr>
                   </thead>
                   <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                      {paginatedLeads.length > 0 ? paginatedLeads.map((lead) => {
                          const priorityLower = (lead.prioritas || '').toLowerCase();
                          return (
                          <tr key={lead.id} className={`hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors ${selectedLeads.includes(lead.id) ? 'bg-blue-50 dark:bg-blue-900/20' : ''}`}>
                              <td className="px-6 py-4">
                                  <button onClick={() => handleSelectOne(lead.id)} className="flex items-center text-slate-400 dark:text-slate-500 hover:text-blue-600 dark:hover:text-blue-400">
                                      {selectedLeads.includes(lead.id) ? <CheckSquare className="w-5 h-5 text-blue-600" /> : <Square className="w-5 h-5" />}
                                  </button>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                  <p className="font-semibold text-slate-900 dark:text-white">{lead.nama}</p>
                                  <p className="text-xs text-slate-500 dark:text-slate-400">{lead.telepon}</p>
                              </td>
                              <td className="px-6 py-4 text-sm text-slate-600 dark:text-slate-400 whitespace-nowrap">{lead.pekerjaan}</td>
                              <td className="px-6 py-4 text-sm text-slate-600 dark:text-slate-400 whitespace-nowrap">{lead.domisili}</td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                  <span className={`inline-flex px-2 py-1 rounded-full text-xs font-semibold border ${
                                      priorityLower === 'high' ? 'bg-rose-100 text-rose-700 border-rose-200 dark:bg-rose-900/30 dark:text-rose-300 dark:border-rose-800' :
                                      priorityLower === 'medium' ? 'bg-amber-100 text-amber-700 border-amber-200 dark:bg-amber-900/30 dark:text-amber-300 dark:border-amber-800' :
                                      'bg-emerald-100 text-emerald-700 border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-300 dark:border-emerald-800'
                                  }`}>
                                      {capitalizeFirst(lead.prioritas)}
                                  </span>
                              </td>
                              <td className="px-6 py-4 text-sm whitespace-nowrap">
                                  {lead.sales_name && lead.sales_name !== 'Belum Ditugaskan' ? (
                                      <div className="flex items-center gap-2 text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-900/30 px-3 py-1 rounded-full w-fit">
                                          <Users className="w-3 h-3" />
                                          <span className="font-medium text-xs">{lead.sales_name}</span>
                                      </div>
                                  ) : (
                                      <span className="text-slate-400 dark:text-slate-500 text-xs italic">Belum ada</span>
                                  )}
                              </td>
                          </tr>
                      )}) : (
                          <tr>
                              <td colSpan="6" className="px-6 py-12 text-center text-slate-500 dark:text-slate-400">
                                  Tidak ada data leads yang sesuai filter.
                              </td>
                          </tr>
                      )}
                   </tbody>
                </table>
              </div>
           )}
        </div>

        {/* Pagination Controls */}
        <div className="px-6 py-4 border-t border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 flex items-center justify-between rounded-b-xl mt-[-1px] relative z-10">
          <div className="text-sm text-slate-500 dark:text-slate-400">
              Menampilkan <span className="font-medium text-slate-900 dark:text-white">{Math.min(startIndex + 1, filteredLeads.length)} - {Math.min(endIndex, filteredLeads.length)}</span> dari <span className="font-medium text-slate-900 dark:text-white">{filteredLeads.length}</span> data
          </div>
          
          <div className="flex items-center gap-2">
              <button
                  onClick={handlePrevPage}
                  disabled={currentPage === 1 || isLoading}
                  className="p-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                  <ChevronLeft className="w-4 h-4" />
              </button>
              
              {/* Simple Page Indicator */}
              <div className="hidden sm:flex gap-1">
                  {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                      let pageNum = i + 1;
                      if (totalPages > 5 && currentPage > 3) pageNum = currentPage - 2 + i;
                      if (pageNum > totalPages) return null;
                      
                      return (
                          <button
                              key={pageNum}
                              onClick={() => setCurrentPage(pageNum)}
                              className={`w-8 h-8 text-xs font-medium rounded-lg border transition-colors ${
                                  currentPage === pageNum
                                      ? 'bg-blue-600 text-white border-blue-600'
                                      : 'bg-white dark:bg-slate-700 text-slate-600 dark:text-slate-300 border-slate-300 dark:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-600'
                              }`}
                          >
                              {pageNum}
                          </button>
                      );
                  })}
              </div>

              <button
                  onClick={handleNextPage}
                  disabled={currentPage === totalPages || isLoading}
                  className="p-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                  <ChevronRight className="w-4 h-4" />
              </button>
          </div>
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
   </div>
  );
};

export default LeadDistributionPage;