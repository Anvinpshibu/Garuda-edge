import React from 'react';
import { motion } from 'framer-motion';
import EdgeNodeCard from '../components/hardware/EdgeNodeCard';
import SystemComponentStatus from '../components/hardware/SystemComponentStatus';
import HardwareAlerts from '../components/hardware/HardwareAlerts';
import NetworkIO from '../components/hardware/NetworkIO';
import ActivityFeed from '../components/hardware/ActivityFeed';
import InfrastructureHistory from '../components/hardware/InfrastructureHistory';
import PowerThermal from '../components/hardware/PowerThermal';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.07 } }
};

const itemVariants = {
  hidden: { y: 20, opacity: 0 },
  visible: { y: 0, opacity: 1, transition: { duration: 0.4, ease: 'easeOut' } }
};

/* ─── Edge Node data ─────────────────────────────────────── */
const edgeNodes = [
  {
    name: 'EDGE-NODE-01',
    ip: '192.168.1.101',
    status: 'ONLINE',
    gpuTemp: '91°C',
    streams: 4,
    models: 3,
    fps: 47,
    cpuLoad: 78,
    uptime: '12d 4h',
    tags: ['YOLOv8', 'ResNet50', 'CLIP']
  },
  {
    name: 'EDGE-NODE-02',
    ip: '192.168.1.102',
    status: 'ONLINE',
    gpuTemp: '86°C',
    streams: 6,
    models: 2,
    fps: 31,
    cpuLoad: 52,
    uptime: '5d 11h',
    tags: ['YOLOv8', 'DeepSORT']
  },
  {
    name: 'EDGE-NODE-03',
    ip: '192.168.1.103',
    status: 'WARNING',
    gpuTemp: '97°C',
    streams: 2,
    models: 1,
    fps: 18,
    cpuLoad: 30,
    uptime: '0d 7h',
    tags: ['YOLO-NAS']
  }
];

const Hardware = () => {
  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={containerVariants}
      className="max-w-[1800px] mx-auto space-y-6 pb-8"
    >
      {/* ── Header ───────────────────────────────────────── */}
      <motion.div variants={itemVariants} className="flex flex-col gap-1">
        <h1 className="text-4xl font-black text-[#111827] tracking-tight">Hardware Monitoring</h1>
        <p className="text-gray-400 font-medium">Premium edge AI infrastructure dashboard</p>
      </motion.div>

      {/* ── ROW 1: System Component Status ───────────────── */}
      <motion.div variants={itemVariants}>
        <SystemComponentStatus />
      </motion.div>

      {/* ── ROW 2: Hardware Alerts (8) + Network I/O (4) ─── */}
      <div className="grid grid-cols-12 gap-6">
        <motion.div variants={itemVariants} className="col-span-12 lg:col-span-8">
          <HardwareAlerts />
        </motion.div>
        <motion.div variants={itemVariants} className="col-span-12 lg:col-span-4">
          <NetworkIO />
        </motion.div>
      </div>

      {/* ── ROW 3: Infrastructure History (8) + Activity Feed (4) */}
      <div className="grid grid-cols-12 gap-6">
        <motion.div variants={itemVariants} className="col-span-12 lg:col-span-8">
          <InfrastructureHistory />
        </motion.div>
        <motion.div variants={itemVariants} className="col-span-12 lg:col-span-4">
          <ActivityFeed />
        </motion.div>
      </div>

      {/* ── ROW 4: Power & Thermal (4) + Edge Nodes (8) ──── */}
      <div className="grid grid-cols-12 gap-6 items-stretch">
        {/* Power & Thermal */}
        <motion.div variants={itemVariants} className="col-span-12 lg:col-span-4">
          <PowerThermal />
        </motion.div>

        {/* 3 Edge Node Cards inside a sub-grid */}
        <motion.div variants={itemVariants} className="col-span-12 lg:col-span-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 h-full">
            {edgeNodes.map((node) => (
              <EdgeNodeCard key={node.name} {...node} />
            ))}
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
};

export default Hardware;
