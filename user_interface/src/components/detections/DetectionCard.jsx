import React from 'react';
import { motion } from 'framer-motion';
import { User, Car, Truck, Activity, MapPin, Clock } from 'lucide-react';

const DetectionCard = ({ className, confidence, location, time }) => {
  const getDetectionIcon = (type) => {
    switch (type?.toLowerCase()) {
      case 'person':
        return User;
      case 'vehicle':
        return Car;
      case 'forklift':
        return Truck;
      default:
        return Activity;
    }
  };

  const getDetectionColor = (type) => {
    switch (type?.toLowerCase()) {
      case 'person':
        return 'bg-orange-500';
      case 'vehicle':
        return 'bg-blue-500';
      case 'forklift':
        return 'bg-yellow-500';
      default:
        return 'bg-gray-500';
    }
  };

  const DetectionIcon = getDetectionIcon(className);

  return (
    <motion.div 
      whileHover={{ y: -4 }}
      className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden group transition-all duration-300 flex flex-col hover:shadow-orange-500/20 hover:border-orange-200"
    >
      {/* Visual Area */}
      <div className="relative aspect-[4/3] bg-[#0B0B0F] flex items-center justify-center overflow-hidden">
        {/* Animated scan line overlay */}
        <motion.div 
          className="absolute inset-0 z-10 pointer-events-none"
          initial={{ backgroundPosition: '0% 0%' }}
          animate={{ backgroundPosition: ['0% 0%', '0% 100%'] }}
          transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
          style={{
            background: 'linear-gradient(180deg, transparent 0%, rgba(255, 138, 0, 0.1) 50%, transparent 100%)',
            backgroundSize: '100% 200%'
          }}
        />
        
        {/* Subtle orange glow border */}
        <div className="absolute inset-0 border-2 border-orange-500/20 rounded-2xl pointer-events-none" />
        
        {/* Detection placeholder with realistic AI preview style */}
        <div className="w-full h-full relative flex items-center justify-center">
          {/* Simulated detection box */}
          <div className="relative w-3/4 h-3/4 border-2 border-orange-500/60 rounded-xl bg-orange-500/5 backdrop-blur-sm">
            {/* Corner brackets */}
            <div className="absolute top-0 left-0 w-6 h-6 border-t-3 border-l-3 border-orange-500 rounded-tl-lg" />
            <div className="absolute top-0 right-0 w-6 h-6 border-t-3 border-r-3 border-orange-500 rounded-tr-lg" />
            <div className="absolute bottom-0 left-0 w-6 h-6 border-b-3 border-l-3 border-orange-500 rounded-bl-lg" />
            <div className="absolute bottom-0 right-0 w-6 h-6 border-b-3 border-r-3 border-orange-500 rounded-br-lg" />
            
            {/* Detection icon */}
            <div className="absolute inset-0 flex items-center justify-center">
              <motion.div 
                className="w-20 h-20 bg-white/5 rounded-2xl flex items-center justify-center border border-white/10 backdrop-blur-sm"
                whileHover={{ scale: 1.1, backgroundColor: 'rgba(255, 138, 0, 0.1)' }}
                transition={{ duration: 0.3 }}
              >
                <DetectionIcon className="w-10 h-10 text-orange-400" />
              </motion.div>
            </div>
          </div>
        </div>

        {/* Confidence badge pill at top-right */}
        <div className="absolute top-3 right-3 z-20">
          <div className="bg-black/60 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/10">
            <span className="text-white text-xs font-bold">{confidence.toFixed(1)}%</span>
          </div>
        </div>

        {/* Detection label badge at bottom-left */}
        <div className="absolute bottom-3 left-3 z-20">
          <div className={`flex items-center gap-2 ${getDetectionColor(className)} px-3 py-1.5 rounded-full shadow-lg`}>
            <DetectionIcon className="w-3.5 h-3.5 text-white" />
            <span className="text-white text-xs font-bold">{className}</span>
          </div>
        </div>

        {/* Live pulse indicator */}
        <div className="absolute top-3 left-3 z-20 flex items-center gap-2">
          <motion.div 
            className="w-2 h-2 bg-green-500 rounded-full"
            animate={{ scale: [1, 1.2, 1], opacity: [1, 0.7, 1] }}
            transition={{ duration: 1.5, repeat: Infinity }}
          />
          <span className="text-white text-[10px] font-medium tracking-wide">LIVE</span>
        </div>
      </div>

      {/* Footer Area */}
      <div className="p-4 flex justify-between items-center bg-white border-t border-gray-50">
        <div className="flex items-center gap-2">
          <MapPin className="w-3.5 h-3.5 text-gray-400" />
          <span className="text-xs text-gray-600 font-medium">{location}</span>
        </div>
        <div className="flex items-center gap-2">
          <Clock className="w-3.5 h-3.5 text-gray-400" />
          <span className="text-xs text-gray-400">{time}</span>
        </div>
      </div>
    </motion.div>
  );
};

export default DetectionCard;
