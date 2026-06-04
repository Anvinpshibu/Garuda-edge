import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  X, Copy, Check, QrCode, Mail, MessageCircle, 
  MessageSquare, Send, Users, Shield, Clock, Globe, Lock, Play
} from 'lucide-react';

const socialIcons = {
  whatsapp: MessageCircle,
  telegram: Send,
  email: Mail,
  teams: Users,
  slack: MessageSquare,
};
import usePlaybackStore from '../../store/playbackStore';

const ShareModal = () => {
  const { selectedEvent, shareModalOpen, closeShareModal, sharePosition } = usePlaybackStore();
  const [copied, setCopied] = useState(false);
  const [settings, setSettings] = useState({
    publicLink: true,
    expire24h: false,
    passwordProtected: false,
  });
  const [password, setPassword] = useState('');
  
  const modalRef = useRef(null);
  const [adjustedPos, setAdjustedPos] = useState({ top: 0, left: 0 });

  useEffect(() => {
    if (shareModalOpen && sharePosition) {
      // Calculate adjusted position to prevent overflow
      const modalWidth = 400; // max-w-[400px]
      const modalHeight = 650; // approximate height
      const padding = 20;

      let top = sharePosition.top;
      let left = sharePosition.left;

      if (left + modalWidth + padding > window.innerWidth) {
        left = window.innerWidth - modalWidth - padding;
      }
      if (left < padding) left = padding;

      if (top + modalHeight + padding > window.innerHeight) {
        // If it overflows bottom, try to position it above the button
        top = sharePosition.top - modalHeight - 50; // 50 is approx button height + spacing
      }
      if (top < padding) top = padding;

      setAdjustedPos({ top, left });
    }
  }, [shareModalOpen, sharePosition]);

  // Handle click outside & Escape
  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape') closeShareModal();
    };
    
    // Add event listeners
    if (shareModalOpen) {
      document.addEventListener('keydown', handleEscape);
    }
    
    return () => {
      document.removeEventListener('keydown', handleEscape);
    };
  }, [shareModalOpen, closeShareModal]);

  const handleCopy = () => {
    navigator.clipboard.writeText(`https://garuda.ai/playback/event/${selectedEvent?.id}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    
    // Create a toast from anywhere by dispatching custom event or simple alert (Zustand doesn't have toast yet, but the user requested success toast)
    // Assuming PlaybackHistory handles toasts or we can just show the Check icon.
  };

  const handleToggle = (key) => {
    setSettings(prev => ({ ...prev, [key]: !prev[key] }));
  };

  if (!shareModalOpen || !selectedEvent) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[100] pointer-events-none">
        {/* We use a backdrop that accepts pointer events to close */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 bg-black/10 backdrop-blur-[2px] pointer-events-auto"
          onClick={closeShareModal}
        />

        <motion.div
          ref={modalRef}
          initial={{ opacity: 0, scale: 0.95, y: -10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: -10 }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          style={{ top: adjustedPos.top, left: adjustedPos.left }}
          className="absolute pointer-events-auto w-full max-w-[400px] bg-white/95 backdrop-blur-xl rounded-2xl shadow-2xl border border-orange-100 overflow-hidden flex flex-col"
        >
          {/* Header */}
          <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between bg-gradient-to-r from-orange-50/50 to-transparent">
            <div>
              <h3 className="font-bold text-slate-900">Share Event</h3>
              <p className="text-xs text-slate-500">Send playback access to others</p>
            </div>
            <button
              onClick={closeShareModal}
              className="p-1.5 text-slate-400 hover:text-orange-500 hover:bg-orange-50 rounded-xl transition-all"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-5 overflow-y-auto max-h-[calc(100vh-140px)] custom-scrollbar space-y-6">
            
            {/* Preview Info */}
            <div className="flex gap-4 items-center bg-gray-50/50 p-3 rounded-xl border border-gray-100">
              <div className="w-20 h-14 bg-slate-900 rounded-lg relative overflow-hidden shrink-0 flex items-center justify-center">
                 <div className="absolute inset-0 bg-gradient-to-br from-orange-500/20 to-transparent" />
                 <Play className="w-5 h-5 text-orange-400 fill-orange-400" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold text-slate-900 truncate">{selectedEvent.title}</p>
                <p className="text-xs text-slate-500 truncate">{selectedEvent.camera} • {selectedEvent.timestamp}</p>
                <p className="text-xs text-orange-600 font-medium mt-0.5">{selectedEvent.duration}</p>
              </div>
            </div>

            {/* Copy Link */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Playback Link</label>
              <div className="flex gap-2">
                <div className="flex-1 bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-sm text-slate-600 truncate flex items-center">
                  https://garuda.ai/playback/event/{selectedEvent.id}
                </div>
                <button
                  onClick={handleCopy}
                  className={`px-4 py-2 rounded-xl flex items-center justify-center transition-all ${
                    copied ? 'bg-green-500 text-white' : 'bg-orange-100 text-orange-600 hover:bg-orange-200'
                  }`}
                >
                  {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Share Options */}
            <div className="space-y-3">
              <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Share Via</label>
              <div className="flex justify-between gap-2">
                {[
                  { id: 'whatsapp', label: 'WhatsApp', color: 'text-green-500', bg: 'bg-green-50 hover:bg-green-100' },
                  { id: 'email', label: 'Email', color: 'text-blue-500', bg: 'bg-blue-50 hover:bg-blue-100' },
                  { id: 'telegram', label: 'Telegram', color: 'text-sky-500', bg: 'bg-sky-50 hover:bg-sky-100' },
                  { id: 'slack', label: 'Slack', color: 'text-purple-500', bg: 'bg-purple-50 hover:bg-purple-100' },
                  { id: 'teams', label: 'Teams', color: 'text-indigo-500', bg: 'bg-indigo-50 hover:bg-indigo-100' },
                ].map((app, i) => {
                  const Icon = socialIcons[app.id];
                  return (
                    <button key={i} className={`w-12 h-12 rounded-xl flex items-center justify-center transition-all group ${app.bg}`} title={app.label}>
                      <Icon className={`w-5 h-5 ${app.color} group-hover:scale-110 transition-transform`} />
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Settings */}
            <div className="space-y-3">
              <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Link Settings</label>
              <div className="space-y-2">
                {/* Setting Toggles */}
                {[
                  { id: 'publicLink', icon: Globe, label: 'Public Link', desc: 'Anyone with the link can view' },
                  { id: 'expire24h', icon: Clock, label: 'Expire in 24 Hours', desc: 'Link automatically revokes tomorrow' },
                  { id: 'passwordProtected', icon: Lock, label: 'Password Protected', desc: 'Require code to access playback' },
                ].map((setting) => (
                  <div key={setting.id} className="flex items-center justify-between p-3 rounded-xl border border-gray-100 hover:bg-gray-50/50 transition-colors cursor-pointer" onClick={() => handleToggle(setting.id)}>
                    <div className="flex items-center gap-3">
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${settings[setting.id] ? 'bg-orange-100 text-orange-600' : 'bg-gray-100 text-slate-400'}`}>
                        <setting.icon className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-slate-900">{setting.label}</p>
                        <p className="text-xs text-slate-500">{setting.desc}</p>
                      </div>
                    </div>
                    {/* Simple Toggle */}
                    <div className={`w-10 h-6 rounded-full p-1 transition-colors ${settings[setting.id] ? 'bg-orange-500' : 'bg-gray-200'}`}>
                      <div className={`w-4 h-4 bg-white rounded-full transition-transform ${settings[setting.id] ? 'translate-x-4 shadow-sm' : 'translate-x-0'}`} />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Password Input */}
            <AnimatePresence>
              {settings.passwordProtected && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="overflow-hidden"
                >
                  <div className="pt-2">
                    <input 
                      type="password" 
                      placeholder="Enter secure password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-200 focus:border-orange-400 text-sm"
                    />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* QR Code */}
            <div className="pt-4 border-t border-gray-100 flex items-center justify-center">
              <div className="bg-white p-2 rounded-xl border border-gray-200 shadow-sm flex flex-col items-center gap-2">
                <QrCode className="w-24 h-24 text-slate-800" strokeWidth={1} />
                <span className="text-[10px] font-bold text-slate-400 tracking-widest uppercase">Scan to View</span>
              </div>
            </div>

          </div>

          {/* Footer */}
          <div className="px-5 py-4 border-t border-gray-100 bg-gray-50 flex gap-3">
            <button
              onClick={closeShareModal}
              className="flex-1 py-2.5 text-sm font-medium text-slate-600 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={closeShareModal}
              className="flex-1 py-2.5 text-sm font-bold text-white bg-gradient-to-r from-orange-500 to-orange-600 rounded-xl hover:shadow-lg hover:shadow-orange-500/25 transition-all"
            >
              Share Now
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default ShareModal;
