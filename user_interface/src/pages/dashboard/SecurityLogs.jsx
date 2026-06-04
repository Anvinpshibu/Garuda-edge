import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  FileSpreadsheet, 
  Search, 
  Filter, 
  Download, 
  ChevronLeft, 
  ChevronRight, 
  Clock, 
  User, 
  Network, 
  Activity,
  PlusCircle,
  FileCode
} from 'lucide-react';
import useSecurityStore from '../../store/useSecurityStore';

const SecurityLogs = () => {
  const { logs, addManualLog } = useSecurityStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [showSimLog, setShowSimLog] = useState(false);
  const [simEvent, setSimEvent] = useState('User Login via WebConsole');
  const [simUser, setSimUser] = useState('operator_admin');
  const [simStatus, setSimStatus] = useState('Success');

  // Filter logs
  const filteredLogs = logs.filter((log) => {
    const matchesSearch = 
      log.event.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.user.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.ip.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = statusFilter === 'All' || log.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  // Pagination calculations
  const totalLogs = filteredLogs.length;
  const totalPages = Math.ceil(totalLogs / pageSize) || 1;
  const startIndex = (currentPage - 1) * pageSize;
  const paginatedLogs = filteredLogs.slice(startIndex, startIndex + pageSize);

  const getStatusStyles = (status) => {
    switch (status) {
      case 'Success':
        return 'border-emerald-250 text-emerald-700 bg-emerald-50';
      case 'Failed':
        return 'border-red-200 text-red-700 bg-red-50';
      case 'Blocked':
      default:
        return 'border-purple-200 text-purple-700 bg-purple-50';
    }
  };

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setCurrentPage(newPage);
    }
  };

  const handleSimLogSubmit = () => {
    addManualLog(simEvent, simUser, simStatus);
    setShowSimLog(false);
  };

  // CSV Exporter
  const handleExportCSV = () => {
    if (filteredLogs.length === 0) return;

    // Build CSV Content
    const headers = ['Timestamp', 'User', 'Event', 'IP Address', 'Status'];
    const rows = filteredLogs.map((log) => [
      `"${log.timestamp}"`,
      `"${log.user}"`,
      `"${log.event.replace(/"/g, '""')}"`,
      `"${log.ip}"`,
      `"${log.status}"`
    ]);

    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    
    // Create download blob
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `garuda_edge_security_audit_${new Date().toISOString().slice(0,10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    // Track export action in logs
    addManualLog('Audit Logs CSV Export Generated', 'security_exporter', 'Success');
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6 text-[#111827] pb-12 font-sans"
    >
      {/* Header section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-gray-200 pb-6">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-orange-50 rounded-xl flex items-center justify-center border border-orange-100">
            <FileSpreadsheet className="w-6 h-6 text-[#FF8A00]" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-gray-900">
              Security Audit Logs
            </h1>
            <p className="text-[#6B7280] text-sm">
              Secured Decentralized Event Ledger and Access Auditing Log
            </p>
          </div>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => setShowSimLog(true)}
            className="flex items-center gap-1.5 px-3 py-2 bg-white border border-gray-200 hover:bg-gray-50 rounded-xl text-xs font-semibold text-gray-700 cursor-pointer shadow-sm"
          >
            <PlusCircle className="w-3.5 h-3.5 text-[#6B7280]" />
            <span>Create Mock Event</span>
          </button>
          
          <button
            onClick={handleExportCSV}
            disabled={filteredLogs.length === 0}
            className="flex items-center gap-2 px-4 py-2 bg-[#FF8A00] hover:bg-[#FFA733] border border-transparent rounded-xl text-sm font-semibold text-white shadow-md shadow-orange-500/10 hover:shadow-orange-500/20 transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <Download className="w-4 h-4" />
            <span>Export to CSV</span>
          </button>
        </div>
      </div>

      {/* Main filter interface */}
      <div className="bg-white border border-gray-200 p-4 rounded-2xl flex flex-col md:flex-row gap-4 items-center shadow-sm">
        {/* Search */}
        <div className="relative w-full md:flex-1">
          <Search className="w-4 h-4 text-[#9CA3AF] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by event details, user profile, or remote IP address..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full bg-[#F5F6FA] border border-gray-200 hover:border-gray-300 focus:border-[#FF8A00] rounded-xl py-2 px-10 text-sm text-[#111827] placeholder-[#9CA3AF] focus:outline-none transition-colors"
          />
        </div>

        {/* Filters */}
        <div className="flex items-center gap-3 w-full md:w-auto justify-end">
          <div className="flex items-center gap-1 text-xs text-[#6B7280]">
            <Filter className="w-3.5 h-3.5" />
            <span>Status:</span>
          </div>

          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="bg-white border border-gray-200 text-xs text-[#111827] rounded-lg px-3 py-1.5 focus:border-[#FF8A00] focus:outline-none cursor-pointer"
          >
            <option value="All">All Events</option>
            <option value="Success">Success</option>
            <option value="Failed">Failed</option>
            <option value="Blocked">Blocked</option>
          </select>

          <select
            value={pageSize}
            onChange={(e) => {
              setPageSize(Number(e.target.value));
              setCurrentPage(1);
            }}
            className="bg-white border border-gray-200 text-xs text-[#111827] rounded-lg px-2.5 py-1.5 focus:border-[#FF8A00] focus:outline-none cursor-pointer"
          >
            <option value={5}>5 Rows</option>
            <option value={10}>10 Rows</option>
            <option value={20}>20 Rows</option>
            <option value={50}>50 Rows</option>
          </select>
        </div>
      </div>

      {/* Audit Log Table */}
      <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50/80 text-[#6B7280] text-xs uppercase tracking-wider font-bold">
                <th className="p-4"><Clock className="w-3.5 h-3.5 text-[#9CA3AF] inline mr-1.5" /> Timestamp</th>
                <th className="p-4"><User className="w-3.5 h-3.5 text-[#9CA3AF] inline mr-1.5" /> User</th>
                <th className="p-4"><Activity className="w-3.5 h-3.5 text-[#9CA3AF] inline mr-1.5" /> Event Signature</th>
                <th className="p-4"><Network className="w-3.5 h-3.5 text-[#9CA3AF] inline mr-1.5" /> IP Address</th>
                <th className="p-4 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-150 text-sm">
              {paginatedLogs.length === 0 ? (
                <tr>
                  <td colSpan="5" className="p-8 text-center text-[#9CA3AF] font-semibold">
                    No matching audit entries recorded in database.
                  </td>
                </tr>
              ) : (
                paginatedLogs.map((log) => (
                  <tr 
                    key={log.id} 
                    className="hover:bg-[#F5F6FA]/50 transition-colors"
                  >
                    <td className="p-4 font-mono text-xs text-[#6B7280]">
                      {new Date(log.timestamp).toLocaleString()}
                    </td>
                    <td className="p-4 font-bold text-gray-900">
                      {log.user}
                    </td>
                    <td className="p-4 text-gray-700">
                      {log.event}
                    </td>
                    <td className="p-4 font-mono text-xs text-[#6B7280]">
                      {log.ip}
                    </td>
                    <td className="p-4 text-center">
                      <span className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-bold border tracking-wide uppercase ${getStatusStyles(log.status)}`}>
                        {log.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Table Footer / Pagination */}
        <div className="p-4 border-t border-gray-200 bg-gray-50/30 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-xs text-[#6B7280] font-medium">
            Showing <span className="text-gray-950 font-bold">{startIndex + 1}</span> to{' '}
            <span className="text-gray-950 font-bold">{Math.min(startIndex + pageSize, totalLogs)}</span> of{' '}
            <span className="text-gray-950 font-bold">{totalLogs}</span> entries
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1}
              className="p-1.5 border border-gray-200 rounded-lg hover:bg-gray-50 text-[#6B7280] hover:text-[#111827] transition-all disabled:opacity-40 disabled:hover:bg-transparent cursor-pointer bg-white"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-xs text-gray-800 px-3 font-bold">
              Page {currentPage} of {totalPages}
            </span>
            <button
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage === totalPages}
              className="p-1.5 border border-gray-200 rounded-lg hover:bg-gray-50 text-[#6B7280] hover:text-[#111827] transition-all disabled:opacity-40 disabled:hover:bg-transparent cursor-pointer bg-white"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Simulator Log Modal */}
      {showSimLog && (
        <div className="fixed inset-0 bg-gray-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white border border-gray-250 rounded-2xl w-full max-w-md p-6 shadow-2xl">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-bold text-gray-950 flex items-center gap-2">
                <FileCode className="w-5 h-5 text-[#FF8A00]" />
                <span>Inject Audit Event Log</span>
              </h3>
              <button 
                onClick={() => setShowSimLog(false)}
                className="text-[#9CA3AF] hover:text-[#6B7280] transition-colors cursor-pointer"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 mb-6">
              <div className="space-y-1.5">
                <label className="text-xs text-[#6B7280] font-bold uppercase tracking-wider block">Event Description</label>
                <input
                  type="text"
                  value={simEvent}
                  onChange={(e) => setSimEvent(e.target.value)}
                  className="w-full bg-[#F5F6FA] border border-gray-200 text-[#111827] text-sm rounded-xl p-3 focus:outline-none focus:border-[#FF8A00]"
                  placeholder="e.g. User logged in, Stream reconnected..."
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs text-[#6B7280] font-bold uppercase tracking-wider block">User Profile</label>
                  <input
                    type="text"
                    value={simUser}
                    onChange={(e) => setSimUser(e.target.value)}
                    className="w-full bg-[#F5F6FA] border border-gray-200 text-[#111827] text-sm rounded-xl p-3 focus:outline-none focus:border-[#FF8A00]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs text-[#6B7280] font-bold uppercase tracking-wider block">Result Status</label>
                  <select
                    value={simStatus}
                    onChange={(e) => setSimStatus(e.target.value)}
                    className="w-full bg-[#F5F6FA] border border-gray-200 text-[#111827] text-sm rounded-xl p-3 focus:outline-none focus:border-[#FF8A00] cursor-pointer"
                  >
                    <option value="Success">Success</option>
                    <option value="Failed">Failed</option>
                    <option value="Blocked">Blocked</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setShowSimLog(false)}
                className="flex-1 bg-white border border-gray-200 text-[#6B7280] hover:bg-gray-50 py-2.5 rounded-xl text-sm font-semibold transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleSimLogSubmit}
                className="flex-1 bg-[#FF8A00] hover:bg-[#FFA733] text-white py-2.5 rounded-xl text-sm font-semibold transition-colors shadow-md shadow-orange-500/10 cursor-pointer"
              >
                Add Log Entry
              </button>
            </div>
          </div>
        </div>
      )}
    </motion.div>
  );
};

export default SecurityLogs;
