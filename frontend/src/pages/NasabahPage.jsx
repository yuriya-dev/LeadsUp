import React, { useState } from 'react';
import { Search, Filter, ArrowUpDown, Phone, FileText, Eye, User, X, Briefcase, MapPin, Heart, Calendar, Download } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { mockNasabah } from '../data/mockData';
import Toast from '../components/Toast';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
// Modal Detail Nasabah
import DetailModal from '../components/modal/DetailModal';
// Modal Aksi Nasabah
import ActionModal from '../components/modal/ActionModal';

const NasabahPage = () => {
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

  const tabs = [
    { id: 'all', label: 'Semua', count: mockNasabah.length },
    { id: 'contacted', label: 'Contacted', count: mockNasabah.filter(n => n.statusKontak === 'contacted').length },
    { id: 'not-contacted', label: 'Not Contacted', count: mockNasabah.filter(n => n.statusKontak === 'not-contacted').length },
    { id: 'follow-up', label: 'Follow Up', count: mockNasabah.filter(n => n.statusKontak === 'follow-up').length }
  ];

  // Get unique pekerjaan for filter
  const uniquePekerjaan = Array.from(new Set(mockNasabah.map(n => n.pekerjaan)));

  const filteredNasabah = mockNasabah
    .filter(nasabah => {
      const matchesSearch = nasabah.nama.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            nasabah.telepon.includes(searchQuery) ||
                            nasabah.pekerjaan.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesTab = activeTab === 'all' || nasabah.statusKontak === activeTab;
      const matchesPrioritas = filterPrioritas === 'all' || nasabah.prioritas === filterPrioritas;
      const matchesPekerjaan = filterPekerjaan === 'all' || nasabah.pekerjaan === filterPekerjaan;
      
      return matchesSearch && matchesTab && matchesPrioritas && matchesPekerjaan;
    })
    .sort((a, b) => {
      let comparison = 0;
      
      if (sortBy === 'nama') {
        comparison = a.nama.localeCompare(b.nama);
      } else if (sortBy === 'prioritas') {
        const priorityOrder = { high: 3, medium: 2, low: 1 };
        comparison = priorityOrder[a.prioritas] - priorityOrder[b.prioritas];
      } else if (sortBy === 'umur') {
        comparison = a.umur - b.umur;
      }
      
      return sortOrder === 'asc' ? comparison : -comparison;
    });

  const getPriorityBadge = (priority) => {
    switch (priority) {
      case 'high':
        return { label: 'High', class: 'bg-rose-100 text-rose-700 border-rose-200' };
      case 'medium':
        return { label: 'Medium', class: 'bg-amber-100 text-amber-700 border-amber-200' };
      case 'low':
        return { label: 'Low', class: 'bg-emerald-100 text-emerald-700 border-emerald-200' };
      default:
        return { label: priority, class: 'bg-slate-100 text-slate-700 border-slate-200' };
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'contacted':
        return { label: 'Contacted', class: 'bg-emerald-100 text-emerald-700 border-emerald-200' };
      case 'follow-up':
        return { label: 'Follow Up', class: 'bg-amber-100 text-amber-700 border-amber-200' };
      case 'not-contacted':
        return { label: 'Not Contacted', class: 'bg-slate-100 text-slate-700 border-slate-200' };
      default:
        return { label: status, class: 'bg-slate-100 text-slate-700 border-slate-200' };
    }
  };

  const downloadPDF = () => {
    // Filter nasabah yang tertarik melakukan deposito
    const interestedNasabah = mockNasabah.filter(n => n.ketertarikan === 'tertarik');
    
    // Create PDF document
    const doc = new jsPDF();
    
    // Add title
    doc.setFontSize(18);
    doc.setTextColor(24, 75, 134); // #184b86
    doc.text('Data Leads Tertarik Deposito', doc.internal.pageSize.getWidth() / 2, 20, { align: 'center' });
    
    // Add subtitle with total count
    doc.setFontSize(10);
    doc.setTextColor(102, 102, 102); // #666
    doc.text(`Total: ${interestedNasabah.length} nasabah`, doc.internal.pageSize.getWidth() / 2, 28, { align: 'center' });
    
    // Prepare table data
    const tableData = interestedNasabah.map((nasabah, index) => [
      index + 1,
      nasabah.nama,
      nasabah.telepon,
      nasabah.pekerjaan,
      nasabah.domisili,
      nasabah.statusKontak,
      nasabah.prioritas,
      nasabah.catatan || '-'
    ]);
    
    // Add table
    autoTable(doc, {
      head: [['No', 'Nama', 'Telepon', 'Pekerjaan', 'Domisili', 'Status Kontak', 'Prioritas', 'Catatan']],
      body: tableData,
      startY: 35,
      styles: {
        fontSize: 8,
        cellPadding: 3
      },
      headStyles: {
        fillColor: [24, 75, 134], // #184b86
        textColor: [255, 255, 255],
        fontStyle: 'bold'
      },
      alternateRowStyles: {
        fillColor: [249, 249, 249]
      }
    });
    
    // Add footer with date
    const finalY = (doc).lastAutoTable.finalY || 40;
    doc.setFontSize(8);
    doc.setTextColor(102, 102, 102);
    const dateText = `Dicetak pada: ${new Date().toLocaleDateString('id-ID', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })}`;
    doc.text(dateText, doc.internal.pageSize.getWidth() / 2, finalY + 10, { align: 'center' });
    
    // Save the PDF
    doc.save(`leads-tertarik-deposito-${new Date().toISOString().split('T')[0]}.pdf`);
  };

  return (
    <div className="min-h-screen bg-linear-to-br from-slate-50 to-slate-100">
      {/* Backdrop for mobile dropdowns */}
      {(filterOpen || sortOpen) && (
        <div 
          className="fixed inset-0 bg-black/20 z-40 sm:hidden"
          onClick={() => {
            setFilterOpen(false);
            setSortOpen(false);
          }}
        />
      )}
      
      <div className="responsive-container p-3 sm:p-6 max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-4 sm:mb-8 pb-3 sm:pb-4 border-b border-slate-200">
          <h1 className="text-xl sm:text-2xl md:text-3xl font-bold mb-2 text-center sm:text-left" style={{ color: '#184b86' }}>Daftar Leads</h1>
          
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
            <button 
              onClick={downloadPDF}
              className="flex items-center justify-center gap-2 px-4 sm:px-5 py-2.5 sm:py-3 text-white rounded-xl shadow-sm transition-colors"
              style={{ background: '#184b86' }}
              onMouseEnter={(e) => e.currentTarget.style.background = '#0f3a6b'}
              onMouseLeave={(e) => e.currentTarget.style.background = '#184b86'}
              title="Download PDF Leads Tertarik"
            >
              <Download className="w-4 h-4" />
              <span className="font-medium text-sm sm:text-base hidden sm:inline">PDF</span>
            </button>
            <div className="relative flex-1 sm:flex-none">
            <button 
              onClick={() => {
                setFilterOpen(!filterOpen);
                setSortOpen(false);
              }}
              className="flex items-center justify-center gap-2 px-4 sm:px-5 py-2.5 sm:py-3 bg-white border border-slate-300 rounded-xl hover:bg-slate-50 shadow-sm transition-colors w-full sm:w-auto"
            >
              <Filter className="w-4 h-4" />
              <span className="font-medium text-sm sm:text-base">Filter</span>
            </button>
            
            {filterOpen && (
              <div className="fixed inset-x-0 top-auto bottom-0 sm:absolute sm:inset-auto sm:right-0 sm:top-full sm:mt-2 w-full sm:w-64 bg-white rounded-t-2xl sm:rounded-xl shadow-2xl border border-slate-200 p-4 z-50 max-h-[80vh] overflow-y-auto">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-semibold text-slate-800">Filter Leads</h3>
                  <button 
                    onClick={() => setFilterOpen(false)}
                    className="sm:hidden p-1 hover:bg-slate-100 rounded-lg"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
                
                <div className="space-y-3">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Prioritas</label>
                    <select
                      value={filterPrioritas}
                      onChange={(e) => setFilterPrioritas(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="all">Semua Prioritas</option>
                      <option value="high">High</option>
                      <option value="medium">Medium</option>
                      <option value="low">Low</option>
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Pekerjaan</label>
                    <select
                      value={filterPekerjaan}
                      onChange={(e) => setFilterPekerjaan(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="all">Semua Pekerjaan</option>
                      {uniquePekerjaan.map(pekerjaan => (
                        <option key={pekerjaan} value={pekerjaan}>{pekerjaan}</option>
                      ))}
                    </select>
                  </div>
                  
                  <button
                    onClick={() => {
                      setFilterPrioritas('all');
                      setFilterPekerjaan('all');
                    }}
                    className="w-full px-3 py-2 text-sm text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                  >
                    Reset Filter
                  </button>
                </div>
              </div>
            )}
            </div>
          
            <div className="relative flex-1 sm:flex-none">
            <button 
              onClick={() => {
                setSortOpen(!sortOpen);
                setFilterOpen(false);
              }}
              className="flex items-center justify-center gap-2 px-4 sm:px-5 py-2.5 sm:py-3 bg-white border border-slate-300 rounded-xl hover:bg-slate-50 shadow-sm transition-colors w-full sm:w-auto"
            >
              <ArrowUpDown className="w-4 h-4" />
              <span className="font-medium text-sm sm:text-base">Sort</span>
            </button>
            
            {sortOpen && (
              <div className="fixed inset-x-0 top-auto bottom-0 sm:absolute sm:inset-auto sm:right-0 sm:top-full sm:mt-2 w-full sm:w-48 bg-white rounded-t-2xl sm:rounded-xl shadow-2xl border border-slate-200 p-2 z-50">
                <div className="flex items-center justify-between px-2 py-2 sm:hidden">
                  <h3 className="font-semibold text-slate-800">Urutkan</h3>
                  <button 
                    onClick={() => setSortOpen(false)}
                    className="p-1 hover:bg-slate-100 rounded-lg"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
                  <button
                    onClick={() => {
                      setSortBy('nama');
                      setSortOpen(false);
                    }}
                    className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                      sortBy === 'nama' ? 'font-medium' : 'text-slate-700 hover:bg-slate-100'
                    }`}
                    style={sortBy === 'nama' ? { background: '#e3f2fd', color: '#184b86' } : {}}
                  >
                    Nama
                  </button>
                  <button
                    onClick={() => {
                      setSortBy('prioritas');
                      setSortOpen(false);
                    }}
                    className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                      sortBy === 'prioritas' ? 'font-medium' : 'text-slate-700 hover:bg-slate-100'
                    }`}
                    style={sortBy === 'prioritas' ? { background: '#e3f2fd', color: '#184b86' } : {}}
                  >
                    Prioritas
                  </button>
                  <button
                    onClick={() => {
                      setSortBy('umur');
                      setSortOpen(false);
                    }}
                    className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                      sortBy === 'umur' ? 'font-medium' : 'text-slate-700 hover:bg-slate-100'
                    }`}
                    style={sortBy === 'umur' ? { background: '#e3f2fd', color: '#184b86' } : {}}
                  >
                    Umur
                  </button>
                <div className="border-t border-slate-200 my-2"></div>
                <button
                  onClick={() => {
                    setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
                  }}
                  className="w-full text-left px-3 py-2 rounded-lg text-sm text-slate-700 hover:bg-slate-100 transition-colors"
                >
                  {sortOrder === 'asc' ? '↑ Ascending' : '↓ Descending'}
                </button>
              </div>
            )}
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 sm:gap-2 mb-4 sm:mb-6 bg-white p-1.5 sm:p-2 rounded-xl shadow-lg border border-slate-200">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-3 sm:px-4 py-2 sm:py-2.5 font-semibold text-xs sm:text-sm rounded-lg transition-all whitespace-nowrap ${
                activeTab === tab.id
                  ? 'text-white shadow-md'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
              style={activeTab === tab.id ? { background: '#184b86' } : {}}
            >
              <span className="block sm:inline">{tab.label}</span> <span className={`${activeTab === tab.id ? 'text-blue-100' : 'text-slate-400'}`}>({tab.count})</span>
            </button>
          ))}
        </div>

        {/* Table */}
        <div className="bg-white rounded-xl shadow-lg border border-slate-200 overflow-hidden">
          {/* Desktop Table View - Hidden on mobile */}
          <div className="desktop-table hidden md:block overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">Nama</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">Telepon</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">Pekerjaan</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">Prioritas</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {filteredNasabah.map((nasabah) => {
                  const priorityBadge = getPriorityBadge(nasabah.prioritas);
                  const statusBadge = getStatusBadge(nasabah.statusKontak);
                  
                  return (
                    <tr key={nasabah.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full flex items-center justify-center" style={{ background: '#184b86' }}>
                            <span className="text-sm font-semibold text-white">{nasabah.nama.charAt(0)}</span>
                          </div>
                          <div>
                            <p className="font-semibold text-slate-900">{nasabah.nama}</p>
                            <p className="text-xs text-slate-500">{nasabah.domisili}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-700">{nasabah.telepon}</td>
                      <td className="px-6 py-4 text-sm text-slate-700">{nasabah.pekerjaan}</td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold border ${statusBadge.class}`}>
                          {statusBadge.label}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold border ${priorityBadge.class}`}>
                          {priorityBadge.label}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex gap-2">
                          <button 
                            onClick={() => {
                              setSelectedNasabah(nasabah);
                              setIsDetailModalOpen(true);
                            }}
                            className="p-2 text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                            title="Lihat Detail"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button 
                            onClick={() => window.open(`tel:${nasabah.telepon}`)}
                            className="p-2 hover:bg-blue-50 rounded-lg transition-colors"
                            style={{ color: '#184b86' }}
                            title="Telepon"
                          >
                            <Phone className="w-4 h-4" />
                          </button>
                          <button 
                            onClick={() => {
                              setSelectedNasabah(nasabah);
                              setIsActionModalOpen(true);
                            }}
                            className="p-2 text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
                            title="Aksi"
                          >
                            <FileText className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Card View */}
          <div className="mobile-cards block md:hidden divide-y divide-slate-200">
            {filteredNasabah.map((nasabah) => {
              const priorityBadge = getPriorityBadge(nasabah.prioritas);
              const statusBadge = getStatusBadge(nasabah.statusKontak);
              
              return (
                <div key={nasabah.id} className="p-4 hover:bg-slate-50 transition-colors">
                  <div className="flex items-start gap-3 mb-3">
                    <div className="w-12 h-12 rounded-full flex items-center justify-center shrink-0" style={{ background: '#184b86' }}>
                      <span className="text-base font-semibold text-white">{nasabah.nama.charAt(0)}</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-slate-900 text-base mb-1">{nasabah.nama}</h3>
                      <p className="text-xs text-slate-500 mb-2">{nasabah.domisili}</p>
                      <div className="flex flex-wrap gap-2">
                        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-semibold border ${priorityBadge.class}`}>
                          {priorityBadge.label}
                        </span>
                        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-semibold border ${statusBadge.class}`}>
                          {statusBadge.label}
                        </span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="space-y-2 mb-3 text-sm">
                    <div className="flex items-center gap-2">
                      <Phone className="w-4 h-4 text-slate-400" />
                      <span className="text-slate-700">{nasabah.telepon}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Briefcase className="w-4 h-4 text-slate-400" />
                      <span className="text-slate-700">{nasabah.pekerjaan}</span>
                    </div>
                  </div>
                  
                  <div className="flex gap-2">
                    <button 
                      onClick={() => {
                        setSelectedNasabah(nasabah);
                        setIsDetailModalOpen(true);
                      }}
                      className="flex-1 flex items-center justify-center gap-2 px-3 py-2 text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors text-sm font-medium"
                    >
                      <Eye className="w-4 h-4" />
                      Detail
                    </button>
                    <button 
                      onClick={() => {
                        setSelectedNasabah(nasabah);
                        setIsActionModalOpen(true);
                      }}
                      className="flex-1 flex items-center justify-center gap-2 px-3 py-2 text-emerald-600 bg-emerald-50 hover:bg-emerald-100 rounded-lg transition-colors text-sm font-medium"
                    >
                      <FileText className="w-4 h-4" />
                      Aksi
                    </button>
                    <button 
                      onClick={() => window.open(`tel:${nasabah.telepon}`)}
                      className="flex items-center justify-center px-3 py-2 hover:bg-blue-50 rounded-lg transition-colors"
                      style={{ color: '#184b86' }}
                    >
                      <Phone className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {filteredNasabah.length === 0 && (
            <div className="text-center py-16 text-slate-500">
              <User className="w-16 h-16 mx-auto mb-4 text-slate-300" />
              <p className="text-lg font-medium">Tidak ada leads yang ditemukan</p>
              <p className="text-sm mt-1">Coba ubah filter atau kata kunci pencarian</p>
            </div>
          )}
        </div>

        {/* Modals */}
        <DetailModal 
          isOpen={isDetailModalOpen}
          onClose={() => {
            setIsDetailModalOpen(false);
            setSelectedNasabah(null);
          }}
          nasabah={selectedNasabah}
        />
        
        <ActionModal 
          isOpen={isActionModalOpen}
          onClose={() => {
            setIsActionModalOpen(false);
            setSelectedNasabah(null);
          }}
          nasabah={selectedNasabah}
          onSaveSuccess={() => setShowToast(true)}
        />

        {/* Toast Notification */}
        <Toast 
          message="Data berhasil disimpan!"
          isVisible={showToast}
          onClose={() => setShowToast(false)}
          duration={1000}
        />
      </div>
    </div>
  );
};

export default NasabahPage;