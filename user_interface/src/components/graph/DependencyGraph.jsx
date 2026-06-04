import React from 'react';
import { motion } from 'framer-motion';
import { Database, Network, MessageSquare, HardDrive, Cpu } from 'lucide-react';

const Node = ({ icon: Icon, label, status, latency, x, y, isActive, isCritical }) => {
  const statusColor = isCritical ? 'bg-red-500' : (isActive ? 'bg-orange-500' : 'bg-green-500');
  const borderColor = isCritical ? 'border-red-400' : (isActive ? 'border-orange-400' : 'border-gray-200');

  return (
    <motion.div 
      initial={{ scale: 0.8, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      whileHover={{ y: -5, scale: 1.05 }}
      className={`absolute bg-white rounded-2xl border ${borderColor} shadow-sm px-5 py-5 w-[180px] min-h-[120px] flex flex-col items-center justify-center gap-2 transition-all duration-300 z-10`}
      style={{ left: x, top: y, transform: 'translate(-50%, -50%)' }}
    >
      <div className={`p-2 rounded-xl ${isActive ? 'bg-orange-100 text-orange-600' : 'bg-gray-100 text-gray-600'}`}>
        <Icon className="w-5 h-5" />
      </div>
      <span className="text-sm font-semibold text-slate-800 text-center">{label}</span>
      <div className="flex items-center gap-2">
        <div className={`w-2 h-2 rounded-full ${statusColor} ${isActive ? 'animate-pulse' : ''}`} />
        <span className="text-xs text-slate-500">{status}</span>
      </div>
      <span className="text-xs font-medium text-slate-600">{latency}</span>
    </motion.div>
  );
};

const DependencyGraph = () => {
  return (
    <div className="bg-white/90 backdrop-blur-xl p-8 rounded-3xl border border-gray-200 shadow-[0_8px_30px_rgba(0,0,0,0.04)] flex flex-col relative w-full">
      <div className="flex items-center justify-between mb-8">
        <h3 className="text-xl font-bold text-slate-900">Service Dependency Graph</h3>
        <div className="absolute top-6 right-6 z-20 inline-flex items-center gap-2 text-sm font-medium text-slate-500">
          <div className="w-2.5 h-2.5 rounded-full bg-green-500 animate-pulse" />
          <span>LIVE</span>
        </div>
      </div>
      
      <div className="relative w-full h-[700px] overflow-hidden rounded-3xl bg-gradient-to-br from-gray-50 to-white border border-gray-100">
        {/* Grid Pattern Background */}
        <div className="absolute inset-0" 
          style={{ 
            backgroundImage: `linear-gradient(0deg, rgba(148,163,184,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(148,163,184,0.08) 1px, transparent 1px)`,
            backgroundSize: '24px 24px'
          }} 
        />
        
        {/* Connection Lines (SVG) */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none">
          <defs>
            <marker id="arrowhead" markerWidth="10" markerHeight="7" refX="10" refY="3.5" orient="auto">
              <polygon points="0 0, 10 3.5, 0 7" fill="#f97316" />
            </marker>
          </defs>
          
          {/* API Gateway → Message Broker */}
          <motion.path 
            d="M 50% 60 L 50% 240" 
            stroke="#f97316" 
            strokeWidth="2" 
            fill="none" 
            markerEnd="url(#arrowhead)"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{ duration: 2, ease: "easeInOut" }}
          />
          <text x="52%" y="150" className="text-xs text-slate-400 fill-current">API Requests</text>
          
          {/* Message Broker → Database */}
          <motion.path 
            d="M 50% 280 L 25% 430" 
            stroke="#f97316" 
            strokeWidth="2" 
            fill="none" 
            markerEnd="url(#arrowhead)"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{ duration: 2, delay: 0.5, ease: "easeInOut" }}
          />
          <text x="35%" y="350" className="text-xs text-slate-400 fill-current">Event Stream</text>
          
          {/* Message Broker → Inference Engine */}
          <motion.path 
            d="M 50% 280 L 75% 430" 
            stroke="#f97316" 
            strokeWidth="2" 
            fill="none" 
            markerEnd="url(#arrowhead)"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{ duration: 2, delay: 1, ease: "easeInOut" }}
          />
          <text x="65%" y="350" className="text-xs text-slate-400 fill-current">Inference Data</text>
          
          {/* Message Broker → RTSP Proxy */}
          <motion.path 
            d="M 50% 280 L 50% 430" 
            stroke="#f97316" 
            strokeWidth="2" 
            fill="none" 
            markerEnd="url(#arrowhead)"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{ duration: 2, delay: 1.5, ease: "easeInOut" }}
          />
          <text x="52%" y="355" className="text-xs text-slate-400 fill-current">RTSP Feed</text>
          
          {/* Data Particles */}
          {[0, 1, 2].map((i) => (
            <motion.circle
              key={i}
              r="3"
              fill="#f97316"
              opacity="0.8"
              initial={{ cx: "50%", cy: 60 }}
              animate={{
                cx: ["50%", "50%"],
                cy: [60, 240],
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                delay: i * 0.7,
                ease: "easeInOut"
              }}
            />
          ))}
          {[0, 1].map((i) => (
            <motion.circle
              key={`db-${i}`}
              r="3"
              fill="#f97316"
              opacity="0.8"
              initial={{ cx: "50%", cy: 280 }}
              animate={{
                cx: ["50%", "25%"],
                cy: [280, 430],
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                delay: i * 1.4,
                ease: "easeInOut"
              }}
            />
          ))}
          {[0, 1].map((i) => (
            <motion.circle
              key={`inference-${i}`}
              r="3"
              fill="#f97316"
              opacity="0.8"
              initial={{ cx: "50%", cy: 280 }}
              animate={{
                cx: ["50%", "75%"],
                cy: [280, 430],
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                delay: i * 2.1,
                ease: "easeInOut"
              }}
            />
          ))}
          {[0, 1].map((i) => (
            <motion.circle
              key={`rtsp-${i}`}
              r="3"
              fill="#f97316"
              opacity="0.8"
              initial={{ cx: "50%", cy: 280 }}
              animate={{
                cx: ["50%", "50%"],
                cy: [280, 430],
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                delay: i * 2.8,
                ease: "easeInOut"
              }}
            />
          ))}
        </svg>

        {/* Service Nodes - Correct Topology with Proper Spacing */}
        <div className="relative w-full h-full">
          {/* API Gateway - Top Center */}
          <Node 
            icon={Network} 
            label="API Gateway" 
            status="Active" 
            latency="24ms" 
            x="50%" 
            y="60px" 
            isActive={true}
          />
          
          {/* Message Broker - Middle Center */}
          <Node 
            icon={MessageSquare} 
            label="Message Broker" 
            status="Healthy" 
            latency="8ms" 
            x="50%" 
            y="240px" 
          />
          
          {/* Database - Bottom Left */}
          <Node 
            icon={Database} 
            label="Database" 
            status="Healthy" 
            latency="5ms" 
            x="25%" 
            y="430px" 
          />
          
          {/* Inference Engine - Bottom Right */}
          <Node 
            icon={Cpu} 
            label="Inference Engine" 
            status="Processing" 
            latency="35ms" 
            x="75%" 
            y="430px" 
            isActive={true}
          />
          
          {/* RTSP Proxy - Bottom Center */}
          <Node 
            icon={HardDrive} 
            label="RTSP Proxy" 
            status="Healthy" 
            latency="12ms" 
            x="50%" 
            y="430px" 
          />
        </div>
      </div>
    </div>
  );
};



export default DependencyGraph;
