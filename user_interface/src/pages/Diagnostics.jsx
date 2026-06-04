import React from 'react';
import { motion } from 'framer-motion';
import ResponseTimeChart from '../components/charts/ResponseTimeChart';
import DependencyGraph from '../components/graph/DependencyGraph';
import HealthChecksSidebar from '../components/health/HealthChecksSidebar';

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

const Diagnostics = () => {
  return (
    <motion.div 
      initial="hidden"
      animate="visible"
      variants={containerVariants}
      className="space-y-8"
    >
      {/* Header */}
      <motion.div variants={itemVariants} className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <h1 className="text-3xl font-bold text-slate-900">Diagnostics</h1>
            <div className="flex items-center gap-2 bg-green-100 px-3 py-1 rounded-full">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
              <span className="text-xs font-semibold text-green-700">SYSTEM HEALTHY</span>
            </div>
          </div>
          <p className="text-gray-600">System health checks and service dependencies</p>
        </div>
        
        <button className="bg-gradient-to-r from-orange-500 to-amber-400 text-white px-6 py-3 rounded-xl font-bold text-sm shadow-lg shadow-orange-500/20 hover:shadow-orange-500/30 hover:-translate-y-0.5 transition-all active:scale-95">
          Run Full Self-Test
        </button>
      </motion.div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 items-start">
        {/* Left Analytics Section */}
        <div className="lg:col-span-3 space-y-8">
          <motion.div variants={itemVariants}>
            <ResponseTimeChart />
          </motion.div>
          <motion.div variants={itemVariants}>
            <DependencyGraph />
          </motion.div>
        </div>

        {/* Right Health Checks Sidebar */}
        <motion.div variants={itemVariants} className="lg:col-span-1 h-full">
          <HealthChecksSidebar />
        </motion.div>
      </div>
    </motion.div>
  );
};

export default Diagnostics;
