import React from 'react';
import { motion } from 'framer-motion';
import { User, Car, Truck, MapPin, Clock } from 'lucide-react';
import useDashboardStore from '../../store/useDashboardStore';

const LiveTimeline = () => {
  const { timelineEvents } = useDashboardStore();

  const getEventIcon = (type) => {
    if (type.toLowerCase().includes('person')) return User;
    if (type.toLowerCase().includes('vehicle')) return Car;
    if (type.toLowerCase().includes('forklift')) return Truck;
    return User;
  };

  const getEventColor = (type) => {
    if (type.toLowerCase().includes('person')) return 'bg-orange-500';
    if (type.toLowerCase().includes('vehicle')) return 'bg-blue-500';
    if (type.toLowerCase().includes('forklift')) return 'bg-yellow-500';
    return 'bg-gray-500';
  };

  const getEventDotColor = (type) => {
    if (type.toLowerCase().includes('person')) return 'border-orange-500 bg-orange-500';
    if (type.toLowerCase().includes('vehicle')) return 'border-blue-500 bg-blue-500';
    if (type.toLowerCase().includes('forklift')) return 'border-yellow-500 bg-yellow-500';
    return 'border-gray-500 bg-gray-500';
  };

  const getEventGlowColor = (type) => {
    if (type.toLowerCase().includes('person')) return 'shadow-[0_0_12px_rgba(249,115,22,0.5)]';
    if (type.toLowerCase().includes('vehicle')) return 'shadow-[0_0_12px_rgba(59,130,246,0.5)]';
    if (type.toLowerCase().includes('forklift')) return 'shadow-[0_0_12px_rgba(234,179,8,0.5)]';
    return 'shadow-[0_0_12px_rgba(107,114,128,0.5)]';
  };

  return (
    <div className="bg-white/80 backdrop-blur-xl p-6 rounded-2xl border border-gray-100 shadow-sm flex flex-col h-full">
      <h3 className="text-lg font-bold text-gray-900 mb-6">Live Timeline</h3>
      
      <div className="relative flex-1">
        {/* Vertical Timeline Connector Line */}
        <div className="absolute left-[11px] top-2 bottom-2 w-0.5 bg-gradient-to-b from-orange-500/20 via-orange-500/10 to-transparent" />
        
        <div className="space-y-5 relative">
          {timelineEvents.map((event, i) => {
            const EventIcon = getEventIcon(event.type);
            const eventColor = getEventColor(event.type);
            const eventDotColor = getEventDotColor(event.type);
            const eventGlowColor = getEventGlowColor(event.type);

            return (
              <motion.div 
                key={i}
                initial={{ x: -10, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: i * 0.1, duration: 0.3 }}
                className="flex gap-4 group"
              >
                {/* Colored Event Dot */}
                <div className="relative z-10 flex-shrink-0">
                  <motion.div 
                    className={`w-3 h-3 rounded-full border-2 ${eventDotColor} group-hover:scale-125 transition-transform duration-300 ${eventGlowColor}`}
                    animate={{ scale: [1, 1.1, 1] }}
                    transition={{ duration: 2, repeat: Infinity, delay: i * 0.2 }}
                  />
                </div>
                
                <div className="flex flex-col gap-2 -mt-0.5 flex-1">
                  <div className="flex items-center gap-2">
                    <div className={`flex items-center gap-1.5 ${eventColor} px-2.5 py-1 rounded-full`}>
                      <EventIcon className="w-3 h-3 text-white" />
                      <span className="text-white text-[11px] font-bold">{event.type}</span>
                    </div>
                  </div>
                  
                  <div className="flex flex-col gap-1.5 pl-1">
                    <div className="flex items-center gap-2 text-xs text-gray-600">
                      <span className="font-semibold text-gray-900">{event.confidence}</span>
                    </div>
                    
                    <div className="flex items-center gap-3 text-[11px] text-gray-400">
                      <div className="flex items-center gap-1">
                        <MapPin className="w-3 h-3" />
                        <span>{event.location}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        <span>{event.time}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default LiveTimeline;
