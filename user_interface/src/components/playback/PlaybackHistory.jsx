import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Calendar, Camera, AlertTriangle, Filter, Play, Download, Share2, FileText, Clock, MapPin, Activity, X, ChevronDown, Link, Users, Mail, Loader2, Check } from 'lucide-react';
import { PermissionGate } from '@/components/rbac/PermissionGate';
import { PERMISSIONS } from '../../rbac/permissions';
import usePlaybackStore from '../../store/playbackStore';
import ShareModal from './ShareModal';
import ExportModal from './ExportModal';

const PlaybackHistory = ({ isOpen, onClose }) => {
  const { openShareModal, openExportModal } = usePlaybackStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCamera, setSelectedCamera] = useState('all');
  const [selectedEventType, setSelectedEventType] = useState('all');
  const [selectedSeverity, setSelectedSeverity] = useState('all');
  const [viewMode, setViewMode] = useState('cards'); // cards or timeline

  // Mock data for playback history
  const historyEvents = [
    {
      id: 1,
      title: 'Security Alert - Unauthorized Access',
      camera: 'Front Gate',
      timestamp: '2024-01-15 14:32:18',
      duration: '00:02:45',
      eventType: 'Security Alert',
      severity: 'critical',
      aiModel: 'YOLOv8-Nano',
      thumbnail: 'security-alert'
    },
    {
      id: 2,
      title: 'Motion Detection - Package Delivery',
      camera: 'Loading Dock',
      timestamp: '2024-01-15 13:18:42',
      duration: '00:01:23',
      eventType: 'Motion Detection',
      severity: 'normal',
      aiModel: 'MotionNet',
      thumbnail: 'motion-detection'
    },
    {
      id: 3,
      title: 'Vehicle Detection - Delivery Truck',
      camera: 'Parking Area',
      timestamp: '2024-01-15 12:45:10',
      duration: '00:03:15',
      eventType: 'Vehicle Detection',
      severity: 'warning',
      aiModel: 'LPRNet',
      thumbnail: 'vehicle-detection'
    },
    {
      id: 4,
      title: 'Perimeter Breach - Fence Climbing',
      camera: 'Warehouse A',
      timestamp: '2024-01-15 11:22:55',
      duration: '00:04:30',
      eventType: 'Perimeter Breach',
      severity: 'critical',
      aiModel: 'FaceNet',
      thumbnail: 'perimeter-breach'
    },
    {
      id: 5,
      title: 'Face Detection - Employee Entry',
      camera: 'Front Gate',
      timestamp: '2024-01-15 10:15:33',
      duration: '00:00:45',
      eventType: 'Face Detection',
      severity: 'normal',
      aiModel: 'FaceNet',
      thumbnail: 'face-detection'
    }
  ];

  const getEventStyle = (eventType) => {
    switch (eventType) {
      case 'Security Alert':
        return { accent: 'orange', border: 'border-l-4 border-orange-500', text: 'text-orange-500', bg: 'bg-orange-50' };
      case 'Motion Detection':
        return { accent: 'cyan', border: 'border-l-4 border-cyan-500', text: 'text-cyan-500', bg: 'bg-cyan-50' };
      case 'Vehicle Detection':
        return { accent: 'purple', border: 'border-l-4 border-purple-500', text: 'text-purple-500', bg: 'bg-purple-50' };
      case 'Perimeter Breach':
        return { accent: 'red', border: 'border-l-4 border-red-500', text: 'text-red-500', bg: 'bg-red-50' };
      case 'Face Detection':
        return { accent: 'green', border: 'border-l-4 border-green-500', text: 'text-green-500', bg: 'bg-green-50' };
      default:
        return { accent: 'gray', border: 'border-l-4 border-gray-500', text: 'text-gray-500', bg: 'bg-gray-50' };
    }
  };

  const getSeverityStyle = (severity) => {
    switch (severity) {
      case 'critical':
        return 'bg-red-100 text-red-700 border-red-200';
      case 'warning':
        return 'bg-orange-100 text-orange-700 border-orange-200';
      case 'normal':
        return 'bg-green-100 text-green-700 border-green-200';
      default:
        return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  const filteredEvents = historyEvents.filter(event => {
    const matchesSearch = event.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         event.camera.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCamera = selectedCamera === 'all' || event.camera === selectedCamera;
    const matchesEventType = selectedEventType === 'all' || event.eventType === selectedEventType;
    const matchesSeverity = selectedSeverity === 'all' || event.severity === selectedSeverity;
    
    return matchesSearch && matchesCamera && matchesEventType && matchesSeverity;
  });

  const historyStats = {
    totalEvents: historyEvents.length,
    securityAlerts: historyEvents.filter(e => e.eventType === 'Security Alert').length,
    aiDetections: historyEvents.filter(e => e.aiModel !== 'MotionNet').length,
    storageUsed: '2.4 GB'
  };

  const [selectedEvent, setSelectedEvent] = useState(null);
  const [showVideoModal, setShowVideoModal] = useState(false);
  const [downloadingId, setDownloadingId] = useState(null);
  const [sharingId, setSharingId] = useState(null);
  const [exportingId, setExportingId] = useState(null);
  const [showShareMenu, setShowShareMenu] = useState(null);
  const [showExportMenu, setShowExportMenu] = useState(null);
  const [toast, setToast] = useState(null);
  const [dropdownPosition, setDropdownPosition] = useState({ top: 0, left: 0 });
  const shareButtonRef = useRef(null);
  const exportButtonRef = useRef(null);

  const handlePlay = (event) => {
    setSelectedEvent(event);
    setShowVideoModal(true);
  };

  const handleDownload = async (event) => {
    setDownloadingId(event.id);
    
    // Simulate download process
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    // Create a mock download
    const link = document.createElement('a');
    link.href = '#'; // In real app, this would be the actual video URL
    link.download = `${event.title.replace(/\s+/g, '_')}.mp4`;
    link.click();
    
    setDownloadingId(null);
    showToast('Playback clip downloaded successfully', 'success');
  };

  const handleShareAction = (event, e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    openShareModal(event, { top: rect.bottom + 8, left: rect.right });
  };

  const handleExportAction = (event) => {
    openExportModal(event);
  };

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (showShareMenu || showExportMenu) {
        setShowShareMenu(null);
        setShowExportMenu(null);
      }
    };

    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        setShowShareMenu(null);
        setShowExportMenu(null);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [showShareMenu, showExportMenu]);

  const showToast = (message, type = 'info') => {
    setToast({ message, type, id: Date.now() });
    setTimeout(() => setToast(null), 3000);
  };

  const copyLink = (event) => {
    const eventUrl = `${window.location.origin}/playback/event/${event.id}`;
    navigator.clipboard.writeText(eventUrl);
    setShowShareMenu(null);
    showToast('Playback link copied', 'success');
  };

  const shareToTeam = (event) => {
    // In real app, this would open team sharing interface
    setShowShareMenu(null);
    showToast('Shared to team successfully', 'success');
  };

  const generatePublicLink = (event) => {
    // In real app, this would generate a public shareable link
    setShowShareMenu(null);
    showToast('Public link generated', 'success');
  };

  const sendViaEmail = (event) => {
    // In real app, this would open email interface
    setShowShareMenu(null);
    showToast('Email interface opened', 'info');
  };

  const exportPDF = async (event) => {
    setExportingId('pdf');
    await new Promise(resolve => setTimeout(resolve, 2000));
    setExportingId(null);
    setShowExportMenu(null);
    showToast('AI event report exported as PDF', 'success');
  };

  const exportJSON = async (event) => {
    setExportingId('json');
    await new Promise(resolve => setTimeout(resolve, 1500));
    setExportingId(null);
    setShowExportMenu(null);
    showToast('AI event report exported as JSON', 'success');
  };

  const exportCSV = async (event) => {
    setExportingId('csv');
    await new Promise(resolve => setTimeout(resolve, 1500));
    setExportingId(null);
    setShowExportMenu(null);
    showToast('AI event report exported as CSV', 'success');
  };

  return (
    <>
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 bg-black/30 backdrop-blur-sm z-40"
            onClick={onClose}
          />
          
          {/* Centered Panel Container */}
          <div 
            className="fixed inset-0 flex items-center justify-center z-50 p-4"
            onClick={(e) => {
              if (e.target === e.currentTarget) {
                setShowShareMenu(null);
                setShowExportMenu(null);
              }
            }}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="w-[92vw] max-w-[1180px] h-[90vh] bg-white rounded-3xl shadow-2xl overflow-visible flex flex-col"
            >
              {/* Sticky Header */}
              <div className="sticky top-0 z-20 bg-white/95 backdrop-blur-xl border-b border-gray-200">
                {/* Header */}
                <div className="px-6 py-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-2xl font-bold text-slate-900">Playback History</h2>
                      <p className="text-slate-500 mt-1">Browse recorded AI events and surveillance clips</p>
                    </div>
                    <button
                      onClick={onClose}
                      className="p-2 text-slate-400 hover:text-slate-600 hover:bg-gray-100 rounded-xl transition-all"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                </div>

                {/* Stats Cards */}
                <div className="px-6 py-4 bg-gray-50 border-b border-gray-200">
                  <div className="grid grid-cols-4 gap-4">
                    <div className="bg-white p-4 rounded-2xl border border-gray-100">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-orange-100 rounded-xl flex items-center justify-center">
                          <Activity className="w-5 h-5 text-orange-600" />
                        </div>
                        <div>
                          <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Total Events</p>
                          <p className="text-lg font-bold text-slate-900">{historyStats.totalEvents}</p>
                        </div>
                      </div>
                    </div>
                    
                    <div className="bg-white p-4 rounded-2xl border border-gray-100">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-red-100 rounded-xl flex items-center justify-center">
                          <AlertTriangle className="w-5 h-5 text-red-600" />
                        </div>
                        <div>
                          <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Security Alerts</p>
                          <p className="text-lg font-bold text-slate-900">{historyStats.securityAlerts}</p>
                        </div>
                      </div>
                    </div>
                    
                    <div className="bg-white p-4 rounded-2xl border border-gray-100">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-purple-100 rounded-xl flex items-center justify-center">
                          <Camera className="w-5 h-5 text-purple-600" />
                        </div>
                        <div>
                          <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">AI Detections</p>
                          <p className="text-lg font-bold text-slate-900">{historyStats.aiDetections}</p>
                        </div>
                      </div>
                    </div>
                    
                    <div className="bg-white p-4 rounded-2xl border border-gray-100">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center">
                          <FileText className="w-5 h-5 text-green-600" />
                        </div>
                        <div>
                          <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Storage Used</p>
                          <p className="text-lg font-bold text-slate-900">{historyStats.storageUsed}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Filter Bar */}
                <div className="px-6 py-4 bg-white">
                  <div className="flex items-center gap-4 flex-wrap">
                    {/* Search */}
                    <div className="flex-1 min-w-[200px] max-w-md">
                      <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input
                          type="text"
                          placeholder="Search playback events..."
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          className="w-full pl-10 pr-4 py-2 bg-white border border-gray-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-orange-200 focus:border-orange-400 text-sm"
                        />
                      </div>
                    </div>

                    {/* Camera Filter */}
                    <div className="relative">
                      <select
                        value={selectedCamera}
                        onChange={(e) => setSelectedCamera(e.target.value)}
                        className="appearance-none bg-white border border-gray-200 rounded-2xl px-4 py-2 pr-8 text-sm focus:outline-none focus:ring-2 focus:ring-orange-200 focus:border-orange-400"
                      >
                        <option value="all">All Cameras</option>
                        <option value="Front Gate">Front Gate</option>
                        <option value="Loading Dock">Loading Dock</option>
                        <option value="Warehouse A">Warehouse A</option>
                        <option value="Parking Area">Parking Area</option>
                      </select>
                      <Camera className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                    </div>

                    {/* Event Type Filter */}
                    <div className="relative">
                      <select
                        value={selectedEventType}
                        onChange={(e) => setSelectedEventType(e.target.value)}
                        className="appearance-none bg-white border border-gray-200 rounded-2xl px-4 py-2 pr-8 text-sm focus:outline-none focus:ring-2 focus:ring-orange-200 focus:border-orange-400"
                      >
                        <option value="all">All Events</option>
                        <option value="Motion Detection">Motion Detection</option>
                        <option value="Security Alert">Security Alert</option>
                        <option value="Vehicle Detection">Vehicle Detection</option>
                        <option value="Perimeter Breach">Perimeter Breach</option>
                        <option value="Face Detection">Face Detection</option>
                      </select>
                      <Filter className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                    </div>

                    {/* Severity Filter */}
                    <div className="relative">
                      <select
                        value={selectedSeverity}
                        onChange={(e) => setSelectedSeverity(e.target.value)}
                        className="appearance-none bg-white border border-gray-200 rounded-2xl px-4 py-2 pr-8 text-sm focus:outline-none focus:ring-2 focus:ring-orange-200 focus:border-orange-400"
                      >
                        <option value="all">All Severities</option>
                        <option value="critical">Critical</option>
                        <option value="warning">Warning</option>
                        <option value="normal">Normal</option>
                      </select>
                      <AlertTriangle className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                    </div>

                    {/* View Mode Toggle */}
                    <div className="flex items-center bg-gray-100 rounded-2xl p-1">
                      <button
                        onClick={() => setViewMode('cards')}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                          viewMode === 'cards' 
                            ? 'bg-white text-orange-600 shadow-sm' 
                            : 'text-gray-500 hover:text-gray-700'
                        }`}
                      >
                        Cards
                      </button>
                      <button
                        onClick={() => setViewMode('timeline')}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                          viewMode === 'timeline' 
                            ? 'bg-white text-orange-600 shadow-sm' 
                            : 'text-gray-500 hover:text-gray-700'
                        }`}
                      >
                        Timeline
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Scrollable Content Area */}
              <div className="flex-1 overflow-y-auto bg-gray-50 p-5">
                {filteredEvents.length === 0 ? (
                  <div className="text-center py-12">
                    <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Clock className="w-8 h-8 text-gray-400" />
                    </div>
                    <p className="text-slate-500 font-medium">No playback history found</p>
                    <p className="text-slate-400 text-sm mt-1">Try adjusting your search or filters</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {filteredEvents.map((event, index) => {
                      const eventStyle = getEventStyle(event.eventType);
                      const severityStyle = getSeverityStyle(event.severity);
                      
                      return (
                        <motion.div
                          key={event.id}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: index * 0.1 }}
                          className="bg-white rounded-3xl border border-gray-100 hover:shadow-lg transition-all duration-200 relative"
                        >
                          <div className="p-5">
                            <div className="grid grid-cols-[140px_1fr_auto] gap-4 items-start">
                              {/* Thumbnail */}
                              <div className="relative shrink-0">
                                <div className="w-[140px] h-20 bg-gradient-to-br from-slate-900 to-black rounded-2xl overflow-visible group cursor-pointer">
                                  <div className="absolute inset-0 bg-gradient-to-br from-orange-500/10 to-transparent" />
                                  <div className="absolute inset-0 flex items-center justify-center">
                                    <button
                                      onClick={() => handlePlay(event)}
                                      className="w-10 h-10 bg-orange-500/20 backdrop-blur-xl rounded-full flex items-center justify-center group-hover:scale-105 transition-transform hover:bg-orange-500/30"
                                      title="Play Video"
                                    >
                                      <Play className="w-4 h-4 text-orange-400 fill-orange-400 ml-0.5" />
                                    </button>
                                  </div>
                                </div>
                                <div className={`absolute top-2 left-2 px-2 py-1 rounded-full text-[10px] font-bold ${severityStyle}`}>
                                  {event.severity.toUpperCase()}
                                </div>
                              </div>

                              {/* Event Details */}
                              <div className="flex-1 min-w-0">
                                <div className="flex items-start justify-between mb-2">
                                  <div className="flex-1">
                                    <h3 className={`font-bold text-lg mb-1 ${eventStyle.text}`}>
                                      {event.title}
                                    </h3>
                                    <div className="flex items-center gap-4 text-sm text-slate-500 flex-wrap">
                                      <div className="flex items-center gap-1">
                                        <Camera className="w-3 h-3" />
                                        <span>{event.camera}</span>
                                      </div>
                                      <div className="flex items-center gap-1">
                                        <Clock className="w-3 h-3" />
                                        <span>{event.timestamp}</span>
                                      </div>
                                      <div className="flex items-center gap-1">
                                        <Activity className="w-3 h-3" />
                                        <span>{event.duration}</span>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                                
                                <div className="flex items-center gap-3">
                                  <span className={`px-2 py-1 rounded-lg text-xs font-bold ${eventStyle.bg} ${eventStyle.text}`}>
                                    {event.eventType}
                                  </span>
                                  <span className="text-xs text-slate-400">
                                    AI Model: {event.aiModel}
                                  </span>
                                </div>
                              </div>

                              {/* Actions */}
                              <div className="flex items-center gap-2 shrink-0 relative z-10">
                                {/* Play Button */}
                                <button
                                  onClick={() => handlePlay(event)}
                                  className="w-10 h-10 bg-orange-100 text-orange-600 rounded-xl hover:bg-orange-50 transition-all duration-200 hover:scale-105 flex items-center justify-center group"
                                  aria-label="Play video"
                                >
                                  <Play className="w-4 h-4" />
                                </button>

                                {/* Download Button */}
                                <PermissionGate permission={PERMISSIONS.EXPORT_MANAGE}>
                                  <button
                                    onClick={() => handleDownload(event)}
                                    disabled={downloadingId === event.id}
                                    className="w-10 h-10 bg-gray-100 text-gray-600 rounded-xl hover:bg-orange-50 hover:text-orange-500 transition-all duration-200 hover:scale-105 flex items-center justify-center group disabled:opacity-50 disabled:cursor-not-allowed"
                                    aria-label="Download clip"
                                  >
                                    {downloadingId === event.id ? (
                                      <Loader2 className="w-4 h-4 animate-spin" />
                                    ) : (
                                      <Download className="w-4 h-4" />
                                    )}
                                  </button>
                                </PermissionGate>

                                {/* Share Button */}
                                <PermissionGate permission={PERMISSIONS.EXPORT_MANAGE}>
                                  <div className="relative group">
                                    <button
                                      
                                      onClick={(e) => handleShareAction(event, e)}
                                      className="w-10 h-10 bg-gray-100 text-gray-600 rounded-xl hover:bg-orange-50 hover:text-orange-500 transition-all duration-200 hover:scale-105 flex items-center justify-center"
                                      aria-label="Share event"
                                    >
                                      <Share2 className="w-4 h-4" />
                                    </button>
                                    {/* Tooltip */}
                                    <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50">
                                      <div className="bg-slate-900 text-white px-2 py-1 rounded-lg text-xs whitespace-nowrap">
                                        Share Event
                                        <div className="absolute top-full left-1/2 -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-slate-900" />
                                      </div>
                                    </div>
                                  </div>
                                </PermissionGate>

                                {/* Export Button */}
                                <PermissionGate permission={PERMISSIONS.EXPORT_MANAGE}>
                                  <div className="relative group">
                                    <button
                                      
                                      onClick={() => handleExportAction(event)}
                                      className="w-10 h-10 bg-gray-100 text-gray-600 rounded-xl hover:bg-purple-50 hover:text-purple-500 transition-all duration-200 hover:scale-105 flex items-center justify-center"
                                      aria-label="Export report"
                                    >
                                      <FileText className="w-4 h-4" />
                                    </button>
                                    {/* Tooltip */}
                                    <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50">
                                      <div className="bg-slate-900 text-white px-2 py-1 rounded-lg text-xs whitespace-nowrap">
                                        Export Report
                                        <div className="absolute top-full left-1/2 -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-slate-900" />
                                      </div>
                                    </div>
                                  </div>
                                </PermissionGate>
                              </div>
                            </div>
                          </div>
                          
                          {/* Left Accent Border */}
                          <div className={`absolute left-0 top-0 bottom-0 w-1 ${eventStyle.border}`} />
                        </motion.div>
                      );
                    })}
                  </div>
                )}
              </div>
              
              {/* Video Playback Modal */}
              <VideoPlaybackModal 
                isOpen={showVideoModal} 
                onClose={() => setShowVideoModal(false)} 
                event={selectedEvent} 
              />
              
              {/* Toast Notifications */}
              <AnimatePresence>
                {toast && (
                  <motion.div
                    initial={{ opacity: 0, y: 50, scale: 0.9 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 50, scale: 0.9 }}
                    className="fixed bottom-6 right-6 bg-slate-900 text-white px-4 py-3 rounded-xl shadow-xl flex items-center gap-3 z-50"
                  >
                    <div className={`w-2 h-2 rounded-full ${
                      toast.type === 'success' ? 'bg-green-400' : 
                      toast.type === 'error' ? 'bg-red-400' : 
                      'bg-blue-400'
                    }`} />
                    <span className="text-sm font-medium">{toast.message}</span>
                    {toast.type === 'success' && (
                      <Check className="w-4 h-4 text-green-400" />
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
      <ShareModal />
      <ExportModal />
    </>
  );
};

// Portal-based Dropdown Component
const VideoPlaybackModal = ({ isOpen, onClose, event }) => {
  if (!isOpen || !event) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50"
            onClick={onClose}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="fixed inset-0 flex items-center justify-center z-50 p-4"
          >
            <div 
              className="bg-white rounded-3xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-visible"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal Header */}
              <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-bold text-slate-900">{event.title}</h3>
                  <p className="text-slate-500 text-sm">{event.camera} • {event.timestamp}</p>
                </div>
                <button
                  onClick={onClose}
                  className="p-2 text-slate-400 hover:text-slate-600 hover:bg-gray-100 rounded-xl transition-all"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Video Player */}
              <div className="aspect-video bg-black relative">
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-white text-center">
                    <Play className="w-16 h-16 mx-auto mb-4 opacity-50" />
                    <p className="text-lg">Video Player Placeholder</p>
                    <p className="text-sm opacity-50">{event.duration}</p>
                  </div>
                </div>
              </div>

              {/* Event Details */}
              <div className="px-6 py-4 border-t border-gray-200">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-slate-500">Event Type</p>
                    <p className="font-semibold text-slate-900">{event.eventType}</p>
                  </div>
                  <div>
                    <p className="text-sm text-slate-500">AI Model</p>
                    <p className="font-semibold text-slate-900">{event.aiModel}</p>
                  </div>
                  <div>
                    <p className="text-sm text-slate-500">Severity</p>
                    <p className="font-semibold text-slate-900 capitalize">{event.severity}</p>
                  </div>
                  <div>
                    <p className="text-sm text-slate-500">Duration</p>
                    <p className="font-semibold text-slate-900">{event.duration}</p>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default PlaybackHistory;
