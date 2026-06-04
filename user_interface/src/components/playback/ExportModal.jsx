import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  X, Download, FileVideo, FileArchive, FileImage, 
  Settings, Check, Loader2, FolderOpen, Share2 
} from 'lucide-react';
import usePlaybackStore from '../../store/playbackStore';

const EXPORT_FORMATS = [
  { id: 'mp4', label: 'MP4 Video', icon: FileVideo },
  { id: 'avi', label: 'AVI Video', icon: FileVideo },
  { id: 'gif', label: 'GIF Animation', icon: FileImage },
  { id: 'zip', label: 'ZIP Snapshot Package', icon: FileArchive },
];

const EXPORT_QUALITIES = ['Low', 'Medium', 'High', 'Original'];

const ExportModal = () => {
  const { 
    selectedEvent, 
    exportModalOpen, 
    closeExportModal,
    exportProgress,
    exportStatus,
    setExportProgress,
    setExportStatus
  } = usePlaybackStore();

  const [format, setFormat] = useState('mp4');
  const [quality, setQuality] = useState('High');
  const [timeRange, setTimeRange] = useState('full'); // full or custom
  const [fileName, setFileName] = useState('');
  const [includeOptions, setIncludeOptions] = useState({
    metadata: true,
    boxes: true,
    audio: false,
    notes: false
  });

  useEffect(() => {
    if (selectedEvent && exportModalOpen) {
      setFileName(`${selectedEvent.title.replace(/\s+/g, '_')}_${selectedEvent.timestamp.replace(/[: ]/g, '_')}`);
      setExportStatus('idle');
      setExportProgress(0);
    }
  }, [selectedEvent, exportModalOpen, setExportStatus, setExportProgress]);

  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape' && (exportStatus === 'idle' || exportStatus === 'complete')) {
        closeExportModal();
      }
    };
    if (exportModalOpen) document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [exportModalOpen, exportStatus, closeExportModal]);

  const handleExport = () => {
    setExportStatus('preparing');
    setExportProgress(0);
    
    // Simulate export process
    let progress = 0;
    const interval = setInterval(() => {
      progress += Math.random() * 15;
      if (progress >= 100) {
        progress = 100;
        clearInterval(interval);
        setExportStatus('complete');
      } else if (progress > 20 && exportStatus !== 'compressing') {
        setExportStatus('compressing');
      }
      setExportProgress(Math.min(progress, 100));
    }, 500);
  };

  const handleToggleOption = (key) => {
    setIncludeOptions(prev => ({ ...prev, [key]: !prev[key] }));
  };

  if (!exportModalOpen || !selectedEvent) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 bg-black/40 backdrop-blur-md"
          onClick={exportStatus === 'idle' || exportStatus === 'complete' ? closeExportModal : undefined}
        />

        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="relative w-full max-w-2xl bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/20 overflow-hidden flex flex-col max-h-[90vh]"
        >
          {/* Header */}
          <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-white/50">
            <div>
              <h2 className="text-xl font-bold text-slate-900">Export Playback</h2>
              <p className="text-sm text-slate-500 mt-0.5">Configure export settings for this event clip</p>
            </div>
            <button
              onClick={closeExportModal}
              disabled={exportStatus === 'preparing' || exportStatus === 'compressing'}
              className="p-2 text-slate-400 hover:text-slate-600 hover:bg-gray-100 rounded-xl transition-all disabled:opacity-50"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Content area */}
          <div className="p-6 overflow-y-auto custom-scrollbar flex-1 space-y-8">
            
            {exportStatus === 'idle' ? (
              <>
                {/* Format Selection */}
                <div className="space-y-3">
                  <label className="text-sm font-semibold text-slate-900">Export Format</label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {EXPORT_FORMATS.map((f) => {
                      const Icon = f.icon;
                      return (
                        <button
                          key={f.id}
                          onClick={() => setFormat(f.id)}
                          className={`flex flex-col items-center justify-center p-4 rounded-2xl border-2 transition-all ${
                            format === f.id 
                              ? 'border-orange-500 bg-orange-50 text-orange-600' 
                              : 'border-gray-100 bg-white text-slate-600 hover:border-orange-200 hover:bg-orange-50/50'
                          }`}
                        >
                          <Icon className={`w-6 h-6 mb-2 ${format === f.id ? 'text-orange-500' : 'text-slate-400'}`} />
                          <span className="text-xs font-medium text-center">{f.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Settings Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Quality & Time Range */}
                  <div className="space-y-6">
                    <div className="space-y-3">
                      <label className="text-sm font-semibold text-slate-900">Export Quality</label>
                      <div className="bg-gray-50 p-1 rounded-xl flex gap-1">
                        {EXPORT_QUALITIES.map((q) => (
                          <button
                            key={q}
                            onClick={() => setQuality(q)}
                            className={`flex-1 py-1.5 text-xs font-medium rounded-lg transition-all ${
                              quality === q 
                                ? 'bg-white text-orange-600 shadow-sm border border-gray-200' 
                                : 'text-slate-500 hover:text-slate-700 hover:bg-gray-200/50'
                            }`}
                          >
                            {q}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-3">
                      <label className="text-sm font-semibold text-slate-900">Time Range</label>
                      <div className="flex gap-3">
                        <button
                          onClick={() => setTimeRange('full')}
                          className={`flex-1 py-2 text-sm font-medium rounded-xl border-2 transition-all ${
                            timeRange === 'full' ? 'border-orange-500 bg-orange-50 text-orange-600' : 'border-gray-100 text-slate-600'
                          }`}
                        >
                          Full Clip
                        </button>
                        <button
                          onClick={() => setTimeRange('custom')}
                          className={`flex-1 py-2 text-sm font-medium rounded-xl border-2 transition-all ${
                            timeRange === 'custom' ? 'border-orange-500 bg-orange-50 text-orange-600' : 'border-gray-100 text-slate-600'
                          }`}
                        >
                          Custom Range
                        </button>
                      </div>
                      
                      {/* Timeline Slider Placeholder */}
                      <AnimatePresence>
                        {timeRange === 'custom' && (
                          <motion.div 
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            className="pt-2 overflow-hidden"
                          >
                            <div className="h-8 bg-gray-100 rounded-lg relative flex items-center px-2">
                              <div className="absolute left-1/4 right-1/4 h-full bg-orange-200 border-x-4 border-orange-500 opacity-50 rounded-sm"></div>
                              <div className="w-full h-1 bg-gray-300 rounded-full relative z-10">
                                <div className="absolute left-1/4 right-1/4 h-full bg-orange-500 rounded-full"></div>
                                <div className="absolute left-1/4 top-1/2 -translate-y-1/2 w-4 h-4 bg-white border-2 border-orange-500 rounded-full shadow cursor-ew-resize -ml-2"></div>
                                <div className="absolute right-1/4 top-1/2 -translate-y-1/2 w-4 h-4 bg-white border-2 border-orange-500 rounded-full shadow cursor-ew-resize -mr-2"></div>
                              </div>
                            </div>
                            <div className="flex justify-between mt-2 text-xs text-slate-500">
                              <span>00:00:15</span>
                              <span>00:01:45</span>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </div>

                  {/* Options */}
                  <div className="space-y-3">
                    <label className="text-sm font-semibold text-slate-900">Include Options</label>
                    <div className="space-y-2 bg-gray-50/50 border border-gray-100 p-4 rounded-2xl">
                      {[
                        { key: 'metadata', label: 'AI Metadata overlay' },
                        { key: 'boxes', label: 'Bounding Boxes' },
                        { key: 'audio', label: 'Original Audio' },
                        { key: 'notes', label: 'Event Notes & Logs' }
                      ].map(({ key, label }) => (
                        <label key={key} className="flex items-center gap-3 cursor-pointer group">
                          <div className={`w-5 h-5 rounded flex items-center justify-center transition-colors ${
                            includeOptions[key] ? 'bg-orange-500 border-orange-500' : 'border-2 border-gray-300 group-hover:border-orange-400'
                          }`}>
                            {includeOptions[key] && <Check className="w-3.5 h-3.5 text-white" />}
                          </div>
                          <span className="text-sm text-slate-700">{label}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                </div>

                {/* File Name */}
                <div className="space-y-3">
                  <label className="text-sm font-semibold text-slate-900">File Name</label>
                  <input
                    type="text"
                    value={fileName}
                    onChange={(e) => setFileName(e.target.value)}
                    className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-200 focus:border-orange-400 text-sm text-slate-700 transition-all"
                  />
                </div>
              </>
            ) : exportStatus === 'complete' ? (
              <motion.div 
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex flex-col items-center justify-center py-10"
              >
                <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mb-6 relative">
                  <div className="absolute inset-0 bg-green-100 rounded-full animate-ping opacity-50"></div>
                  <Check className="w-10 h-10 text-green-600" />
                </div>
                <h3 className="text-2xl font-bold text-slate-900 mb-2">Export Complete!</h3>
                <p className="text-slate-500 mb-8 text-center max-w-sm">
                  Your playback clip has been successfully exported and saved to your device.
                </p>
                
                <div className="grid grid-cols-3 gap-4 w-full">
                  <button className="flex flex-col items-center p-4 bg-orange-50 text-orange-600 rounded-2xl hover:bg-orange-100 transition-colors group">
                    <Download className="w-6 h-6 mb-2 group-hover:scale-110 transition-transform" />
                    <span className="text-xs font-semibold">Download File</span>
                  </button>
                  <button className="flex flex-col items-center p-4 bg-gray-50 text-slate-600 rounded-2xl hover:bg-gray-100 transition-colors group">
                    <FolderOpen className="w-6 h-6 mb-2 group-hover:scale-110 transition-transform" />
                    <span className="text-xs font-semibold">Open Folder</span>
                  </button>
                  <button className="flex flex-col items-center p-4 bg-gray-50 text-slate-600 rounded-2xl hover:bg-gray-100 transition-colors group">
                    <Share2 className="w-6 h-6 mb-2 group-hover:scale-110 transition-transform" />
                    <span className="text-xs font-semibold">Share Export</span>
                  </button>
                </div>
              </motion.div>
            ) : (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex flex-col items-center justify-center py-16"
              >
                <Loader2 className="w-16 h-16 text-orange-500 animate-spin mb-6" />
                <h3 className="text-xl font-bold text-slate-900 mb-2 capitalize">
                  {exportStatus === 'preparing' ? 'Preparing Export...' : 'Compressing Video...'}
                </h3>
                <p className="text-slate-500 mb-8">Please wait while we process your request.</p>
                
                <div className="w-full max-w-md">
                  <div className="flex justify-between text-sm font-medium mb-2">
                    <span className="text-slate-600">Progress</span>
                    <span className="text-orange-600">{Math.round(exportProgress)}%</span>
                  </div>
                  <div className="w-full h-3 bg-gray-100 rounded-full overflow-hidden">
                    <motion.div 
                      className="h-full bg-gradient-to-r from-orange-400 to-orange-500 rounded-full"
                      initial={{ width: 0 }}
                      animate={{ width: `${exportProgress}%` }}
                      transition={{ ease: "linear", duration: 0.2 }}
                    />
                  </div>
                </div>
              </motion.div>
            )}

          </div>

          {/* Footer Actions */}
          {exportStatus === 'idle' && (
            <div className="p-4 border-t border-gray-100 bg-gray-50/50 flex justify-end gap-3">
              <button
                onClick={closeExportModal}
                className="px-6 py-2.5 text-sm font-medium text-slate-600 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleExport}
                className="px-6 py-2.5 text-sm font-bold text-white bg-gradient-to-r from-orange-500 to-orange-600 rounded-xl hover:shadow-lg hover:shadow-orange-500/25 transition-all flex items-center gap-2"
              >
                <Download className="w-4 h-4" />
                Export Now
              </button>
            </div>
          )}
          {exportStatus === 'complete' && (
            <div className="p-4 border-t border-gray-100 bg-gray-50/50 flex justify-center">
               <button
                onClick={closeExportModal}
                className="px-8 py-2.5 text-sm font-medium text-slate-600 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors"
              >
                Close
              </button>
            </div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default ExportModal;
