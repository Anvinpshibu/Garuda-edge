import React from 'react';
import { motion } from 'framer-motion';
import TerminalConsole from '../components/terminal/TerminalConsole';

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

const Logs = () => {
  return (
    <motion.div 
      initial="hidden"
      animate="visible"
      variants={containerVariants}
      className="space-y-8"
    >
      {/* Header */}
      <motion.div variants={itemVariants}>
        <h1 className="text-3xl font-bold text-[#111827]">Logs System</h1>
        <p className="text-[#6B7280] mt-1">Real-time application and system logs</p>
      </motion.div>

      {/* Terminal Section */}
      <motion.div variants={itemVariants}>
        <TerminalConsole />
      </motion.div>
    </motion.div>
  );
};

export default Logs;
