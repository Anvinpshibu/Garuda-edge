import React from 'react';
import { Play } from 'lucide-react';

const PlaybackPlayer = () => {
  return (
    <div className="bg-gradient-to-br from-slate-950 via-black to-slate-900 rounded-2xl aspect-video relative flex items-center justify-center overflow-hidden shadow-[0_10px_40px_rgba(249,115,22,0.12)] border border-orange-500/10 group">
      {/* Top Overlay Gradient */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/30 to-transparent pointer-events-none" />
      
      {/* Bottom Overlay Gradient */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent pointer-events-none" />
      
      {/* Center Play Icon */}
      <div className="w-20 h-20 rounded-full bg-orange-500/15 backdrop-blur-xl border border-orange-400/20 flex items-center justify-center transition-all duration-500 group-hover:scale-105 group-hover:bg-orange-500/20 group-hover:shadow-[0_0_20px_rgba(251,146,60,0.3)] cursor-pointer">
        <Play className="w-8 h-8 text-orange-400 fill-orange-400 ml-1 opacity-80 group-hover:opacity-100 transition-all" />
      </div>
    </div>
  );
};

export default PlaybackPlayer;
