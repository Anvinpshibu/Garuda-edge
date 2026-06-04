import React from 'react';
import { motion } from 'framer-motion';
import StreamCard from '../components/streams/StreamCard';
import useDashboardStore from '../store/useDashboardStore';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1
    }
  }
};

const itemVariants = {
  hidden: { y: 20, opacity: 0 },
  visible: {
    y: 0,
    opacity: 1
  }
};

const Streams = () => {
  const { streamsData } = useDashboardStore();

  return (
    <motion.div 
      initial="hidden"
      animate="visible"
      variants={containerVariants}
      className="space-y-8"
    >
      {/* Header */}
      <motion.div variants={itemVariants}>
        <h1 className="text-3xl font-bold text-[#111827]">Stream Monitoring</h1>
        <p className="text-[#6B7280] mt-1">Live video feeds and RTSP health</p>
      </motion.div>

      {/* Streams Grid */}
      <motion.div 
        variants={itemVariants}
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
      >
        {streamsData.map((stream) => (
          <StreamCard key={stream.id} {...stream} />
        ))}
      </motion.div>
    </motion.div>
  );
};

export default Streams;
