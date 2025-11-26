import React, { useState, useEffect } from 'react';
import { Search, Filter, ArrowUpDown, Phone, FileText, Eye, User, X, Briefcase, MapPin, Heart, Calendar, Download, Archive, ChevronLeft, ChevronRight, Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';

import leadService from '../../services/leadService';
import NasabahList from '../../components/NasabahList';
import Toast from '../../components/Toast';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import DetailModal from '../../components/modal/DetailModal';
import ActionModal from '../../components/modal/ActionModal';

const NasabahPage = () => {
  // --- STATE ---
  const [leadsData, setLeadsData] = useState([]); // Data utama dari API
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('all');
  const [filterOpen, setFilterOpen] = useState(false);
  const [selectedNasabah, setSelectedNasabah] = useState(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isActionModalOpen, setIsActionModalOpen] = useState(false);
  const [sortBy, setSortBy] = useState('prioritas');
  const [sortOrder, setSortOrder] = useState('desc');
  const [filterPrioritas, setFilterPrioritas] = useState('all');
  const [filterPekerjaan, setFilterPekerjaan] = useState('all');
  const [sortOpen, setSortOpen] = useState(false);
  const [showToast, setShowToast] = useState(false);
  
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 50;

  const navigate = useNavigate();

  // --- FETCH DATA ---
  const fetchLeads = async () => {
    setIsLoading(true);
    try {
      const data = await leadService.getAllLeads();
      setLeadsData(data || []); // Pastikan selalu array
      setError(null);
    } catch (err) {
      console.error("Gagal mengambil data leads:", err);
      setError("Gagal memuat data dari server.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchLeads();
  }, []);

  // Reset halaman ke 1 saat filter berubah
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, activeTab, filterPrioritas, filterPekerjaan]);

  // --- FILTER LOGIC ---
  
  // 1. Filter Active (Tidak diarsipkan)
  // Asumsi: API backend sudah memfilter is_archived=false, tapi kita double check di sini jika perlu
  // Jika menggunakan endpoint /leads backend yang sudah kita buat, data yang dikembalikan SUDAH difilter is_archived=false.
  const activeNasabahList = leadsData; 

  // 2. Tab Filter Logic
  const tabs = [
    { id: 'all', label: 'Semua', count: activeNasabahList.length },
    { id: 'contacted', label: 'Contacted', count: activeNasabahList.filter(n => n.status_kontak === 'contacted').length },
    { id: 'not-contacted', label: 'Not Contacted', count: activeNasabahList.filter(n => n.status_kontak === 'not-contacted').length },
    { id: 'follow-up', label: 'Follow Up', count: activeNasabahList.filter(n => n.status_kontak === 'follow-up').length }
  ];

  const uniquePekerjaan = Array.from(new Set(activeNasabahList.map(n => n.pekerjaan))).filter(Boolean);

  // 3. Main Filtering
  const filteredNasabah = activeNasabahList
    .filter(nasabah => {
      // Search
      const searchLower = searchQuery.toLowerCase();
      const matchesSearch = (nasabah.nama || '').toLowerCase().includes(searchLower) ||
                            (nasabah.telepon || '').includes(searchQuery) ||
                            (nasabah.pekerjaan || '').toLowerCase().includes(searchLower);
      
      // Tab (Status)
      // Backend mungkin pakai snake_case (status_kontak), frontend camelCase. Sesuaikan dengan respons API.
      const status = nasabah.status_kontak || 'not-contacted'; 
      const matchesTab = activeTab === 'all' || status === activeTab;
      
      // Dropdown Filters
      const matchesPrioritas = filterPrioritas === 'all' || nasabah.prioritas === filterPrioritas;
      const matchesPekerjaan = filterPekerjaan === 'all' || nasabah.pekerjaan === filterPekerjaan;
      
      return matchesSearch && matchesTab && matchesPrioritas && matchesPekerjaan;
    })
    .sort((a, b) => {
      let comparison = 0;
      if (sortBy === 'nama') {
        comparison = (a.nama || '').localeCompare(b.nama || '');
      } else if (sortBy === 'prioritas') {
        const priorityOrder = { high: 3, medium: 2, low: 1 };
        comparison = (priorityOrder[a.prioritas] || 0) - (priorityOrder[b.prioritas] || 0);
      } else if (sortBy === 'umur') {
        comparison = (a.umur || 0) - (b.umur || 0);
      }
      return sortOrder === 'asc' ? comparison : -comparison;
    });

  // --- PAGINATION LOGIC ---
  const totalPages = Math.ceil(filteredNasabah.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedNasabah = filteredNasabah.slice(startIndex, endIndex);

  const goToPage = (pageNumber) => {
    if (pageNumber >= 1 && pageNumber <= totalPages) {
      setCurrentPage(pageNumber);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  // --- PDF DOWNLOAD ---
  const downloadPDF = () => {
    const interestedNasabah = activeNasabahList.filter(n => n.ketertarikan === 'tertarik');
    const doc = new jsPDF();
    
    doc.setFontSize(18);
    doc.setTextColor(24, 75, 134);
    doc.text('Data Leads Tertarik Deposito', doc.internal.pageSize.getWidth() / 2, 20, { align: 'center' });
    
    doc.setFontSize(10);
    doc.setTextColor(102, 102, 102);
    doc.text(`Total: ${interestedNasabah.length} nasabah`, doc.internal.pageSize.getWidth() / 2, 28, { align: 'center' });
    
    const tableData = interestedNasabah.map((nasabah, index) => [
      index + 1,
      nasabah.nama,
      nasabah.telepon,
      nasabah.pekerjaan,
      nasabah.domisili,
      nasabah.status_kontak || nasabah.statusKontak, // Handle snake/camel case
      nasabah.prioritas,
      nasabah.catatan || '-'
    ]);
    
    autoTable(doc, {
      head: [['No', 'Nama', 'Telepon', 'Pekerjaan', 'Domisili', 'Status', 'Prioritas', 'Catatan']],
      body: tableData,
      startY: 35,
      styles: { fontSize: 8, cellPadding: 3 },
      headStyles: { fillColor: [24, 75, 134], textColor: [255, 255, 255], fontStyle: 'bold' },
      alternateRowStyles: { fillColor: [249, 249, 249] }
    });
    
    const finalY = (doc).lastAutoTable.finalY || 40;
    doc.setFontSize(8);
    doc.setTextColor(102, 102, 102);
    doc.text(`Dicetak pada: ${new Date().toLocaleDateString('id-ID')}`, doc.internal.pageSize.getWidth() / 2, finalY + 10, { align: 'center' });
    doc.save(`leads-tertarik-${new Date().toISOString().split('T')[0]}.pdf`);
  };

  const handleDataUpdate = () => {
    setShowToast(true);
    fetchLeads(); // Refresh data setelah edit
  };

  // --- RENDER ---
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center">
          <Loader2 className="w-10 h-10 animate-spin text-blue-600 mx-auto mb-4" />
          <p className="text-slate-600">Memuat data nasabah...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center text-red-600">
          <p className="font-bold mb-2">Terjadi Kesalahan</p>
          <p>{error}</p>
          <button onClick={fetchLeads} className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">Coba Lagi</button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-linear-to-br from-slate-50 to-slate-100">
      <Helmet>
        <title>Daftar Leads | Bank Portal</title>
      </Helmet>

      {/* Backdrop Mobile */}
      {(filterOpen || sortOpen) && (
        <div className="fixed inset-0 bg-black/20 z-40 sm:hidden" onClick={() => { setFilterOpen(false); setSortOpen(false); }} />
      )}
      
      <div className="responsive-container p-3 sm:p-6 max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-4 sm:mb-8 pb-3 sm:pb-4 border-b border-slate-200 flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl md:text-3xl font-bold mb-2 text-[#184B86]">Daftar Leads</h1>
            <p className="text-sm text-slate-500">Kelola leads aktif Anda di sini</p>
          </div>
          <button 
            onClick={() => navigate('/arsip')}
            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors w-full sm:w-auto justify-center"
          >
            <Archive className="w-4 h-4" />
            Lihat Arsip
          </button>
        </div>

        {/* Search & Actions */}
        <div className="flex flex-col sm:flex-row gap-2 sm:gap-3 mb-4 sm:mb-6">
          <div className="flex-1 relative">
            <Search className="absolute left-3 sm:left-4 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4 sm:w-5 sm:h-5" />
            <input
              type="text"
              placeholder="Cari nama, telepon, atau pekerjaan..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 sm:pl-12 pr-3 sm:pr-4 py-2.5 sm:py-3 text-sm sm:text-base border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white shadow-sm"
            />
          </div>
          <div className="flex gap-2">
            <button onClick={downloadPDF} className="flex items-center justify-center gap-2 px-4 sm:px-5 py-2.5 sm:py-3 text-white rounded-xl shadow-sm transition-colors bg-[#184b86] hover:bg-[#0f3a6b]">
              <Download className="w-4 h-4" />
              <span className="hidden sm:inline text-sm font-medium">PDF</span>
            </button>
            
            <div className="relative flex-1 sm:flex-none">
              <button onClick={() => { setFilterOpen(!filterOpen); setSortOpen(false); }} className="flex items-center justify-center gap-2 px-4 sm:px-5 py-2.5 sm:py-3 bg-white border border-slate-300 rounded-xl hover:bg-slate-50 shadow-sm w-full sm:w-auto">
                <Filter className="w-4 h-4" />
                <span className="text-sm font-medium">Filter</span>
              </button>
              {/* Filter Dropdown Content */}
              {filterOpen && (
                <div className="absolute right-0 mt-2 w-64 bg-white rounded-xl shadow-2xl border border-slate-200 p-4 z-50">
                  <div className="flex justify-between mb-3">
                    <h3 className="font-semibold">Filter</h3>
                    <button onClick={() => setFilterOpen(false)}><X className="w-4 h-4" /></button>
                  </div>
                  <div className="space-y-3">
                    <div>
                      <label className="text-sm text-slate-700 block mb-1">Prioritas</label>
                      <select value={filterPrioritas} onChange={(e) => setFilterPrioritas(e.target.value)} className="w-full border rounded-lg p-2 text-sm">
                        <option value="all">Semua</option>
                        <option value="high">High</option>
                        <option value="medium">Medium</option>
                        <option value="low">Low</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-sm text-slate-700 block mb-1">Pekerjaan</label>
                      <select value={filterPekerjaan} onChange={(e) => setFilterPekerjaan(e.target.value)} className="w-full border rounded-lg p-2 text-sm">
                        <option value="all">Semua</option>
                        {uniquePekerjaan.map(p => <option key={p} value={p}>{p}</option>)}
                      </select>
                    </div>
                    <button onClick={() => { setFilterPrioritas('all'); setFilterPekerjaan('all'); }} className="w-full py-2 text-sm text-slate-600 bg-slate-100 rounded-lg">Reset</button>
                  </div>
                </div>
              )}
            </div>

            <div className="relative flex-1 sm:flex-none">
              <button onClick={() => { setSortOpen(!sortOpen); setFilterOpen(false); }} className="flex items-center justify-center gap-2 px-4 sm:px-5 py-2.5 sm:py-3 bg-white border border-slate-300 rounded-xl hover:bg-slate-50 shadow-sm w-full sm:w-auto">
                <ArrowUpDown className="w-4 h-4" />
                <span className="text-sm font-medium">Sort</span>
              </button>
              {/* Sort Dropdown Content */}
              {sortOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-2xl border border-slate-200 p-2 z-50">
                   {['nama', 'prioritas', 'umur'].map(field => (
                     <button key={field} onClick={() => { setSortBy(field); setSortOpen(false); }} className={`w-full text-left px-3 py-2 rounded-lg text-sm ${sortBy === field ? 'bg-blue-50 text-blue-700' : 'hover:bg-slate-50'}`}>
                       {field.charAt(0).toUpperCase() + field.slice(1)}
                     </button>
                   ))}
                   <div className="border-t my-1"></div>
                   <button onClick={() => setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc')} className="w-full text-left px-3 py-2 rounded-lg text-sm hover:bg-slate-50">
                     {sortOrder === 'asc' ? '↑ Ascending' : '↓ Descending'}
                   </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-6 bg-white p-1.5 rounded-xl shadow-sm border border-slate-200">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`py-2 text-xs sm:text-sm font-medium rounded-lg transition-all ${activeTab === tab.id ? 'bg-[#184b86] text-white shadow' : 'text-slate-600 hover:bg-slate-50'}`}
            >
              {tab.label} ({tab.count})
            </button>
          ))}
        </div>

        {/* Table */}
        <NasabahList 
           data={paginatedNasabah}
           startIndex={startIndex}
           onViewDetail={(nasabah) => { setSelectedNasabah(nasabah); setIsDetailModalOpen(true); }}
           onAction={(nasabah) => { setSelectedNasabah(nasabah); setIsActionModalOpen(true); }}
        />

        {/* Pagination Controls */}
        {filteredNasabah.length > 0 && (
          <div className="mt-6 flex items-center justify-between gap-4">
            <p className="text-sm text-slate-500">
              Menampilkan <span className="font-medium">{startIndex + 1}-{Math.min(endIndex, filteredNasabah.length)}</span> dari {filteredNasabah.length}
            </p>
            <div className="flex items-center gap-2">
              <button onClick={() => goToPage(currentPage - 1)} disabled={currentPage === 1} className="p-2 rounded-lg border border-slate-300 bg-white text-slate-600 hover:bg-slate-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"><ChevronLeft className="w-5 h-5" /></button>
              <div className="flex gap-1">
                {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                   let page = i + 1;
                   if (totalPages > 5 && currentPage > 3) page = currentPage - 2 + i;
                   if (page > totalPages) return null;
                   return (
                     <button key={page} onClick={() => goToPage(page)} className={`w-8 h-8 text-sm font-medium rounded-lg border ${currentPage === page ? 'bg-blue-600 text-white border-blue-600' : 'bg-white hover:bg-slate-50'}`}>
                       {page}
                     </button>
                   )
                })}
              </div>
              <button onClick={() => goToPage(currentPage + 1)} disabled={currentPage === totalPages} className="p-2 rounded-lg border border-slate-300 bg-white text-slate-600 hover:bg-slate-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"><ChevronRight className="w-5 h-5" /></button>
            </div>
          </div>
        )}

        {/* Modals & Toast */}
        <DetailModal 
          isOpen={isDetailModalOpen}
          onClose={() => {
            setIsDetailModalOpen(false);
            setSelectedNasabah(null);
          }}
          nasabah={selectedNasabah}
          onUpdateStatus={(nasabah) => {
             setIsDetailModalOpen(false); 
             setSelectedNasabah(nasabah);
             setIsActionModalOpen(true);
          }}
          onDataChange={fetchLeads}
        />
        <ActionModal isOpen={isActionModalOpen} onClose={() => setIsActionModalOpen(false)} nasabah={selectedNasabah} onSaveSuccess={handleDataUpdate} />
        <Toast message="Data berhasil diperbarui!" isVisible={showToast} onClose={() => setShowToast(false)} duration={3000} />
      </div>
    </div>
  );
};

export default NasabahPage;