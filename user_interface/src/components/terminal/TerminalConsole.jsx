import React from 'react';
import { motion } from 'framer-motion';
import { Terminal, Search, Download, Circle } from 'lucide-react';
import LogLine from '../logs/LogLine';
import useDashboardStore from '../../store/useDashboardStore';

const TerminalConsole = () => {
  const { logsData, autoScroll, toggleAutoScroll } = useDashboardStore();

  return (
    <div className="bg-[#050505] rounded-2xl border border-[#111111] shadow-2xl overflow-hidden flex flex-col h-[600px] group">
      {/* Terminal Header */}
      <div className="bg-[#0A0A0A] border-b border-[#111111] px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Terminal className="w-5 h-5 text-orange-500" />
          <span className="text-xs font-bold text-[#E5E7EB] tracking-wider uppercase font-mono">GARUDA_EDGE_RUNTIME</span>
        </div>

        <div className="flex-1 max-w-md mx-8">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#6B7280]" />
            <input 
              type="text" 
              placeholder="Filter logs..."
              className="w-full bg-[#111111] border border-[#222222] rounded-lg py-1.5 pl-10 pr-4 text-sm text-[#E5E7EB] placeholder-[#6B7280] focus:outline-none focus:border-orange-500/50 transition-all font-mono"
            />
          </div>
        </div>

        <div className="flex items-center gap-4">
          <button 
            onClick={toggleAutoScroll}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-[11px] font-bold transition-all ${
              autoScroll 
                ? 'bg-orange-500/10 text-orange-500 border border-orange-500/20' 
                : 'bg-[#111111] text-[#6B7280] border border-[#222222]'
            }`}
          >
            <Circle className={`w-2 h-2 fill-current ${autoScroll ? 'animate-pulse' : ''}`} />
            Auto-scroll {autoScroll ? 'On' : 'Off'}
          </button>
          
          <button className="p-2 bg-[#111111] border border-[#222222] rounded-lg text-[#6B7280] hover:text-[#E5E7EB] transition-colors">
            <Download className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Logs Area */}
      <div className="flex-1 overflow-y-auto py-4 custom-scrollbar-dark">
        {logsData.map((log, i) => (
          <LogLine key={i} {...log} />
        ))}
        
        {/* Animated Typing Indicator or Live Cursor Placeholder */}
        <div className="px-6 py-2 flex items-center gap-2">
          <div className="w-2 h-4 bg-orange-500 animate-pulse" />
        </div>
      </div>

      {/* Terminal Footer Info */}
      <div className="bg-[#0A0A0A] border-t border-[#111111] px-6 py-2 flex justify-between items-center">
        <span className="text-[10px] text-[#6B7280] font-mono">Status: Connected</span>
        <span className="text-[10px] text-[#6B7280] font-mono">Lines: {logsData.length}</span>
      </div>
    </div>
  );
};

export default TerminalConsole;
