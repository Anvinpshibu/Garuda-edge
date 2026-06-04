import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  AlertTriangle,
  Search,
  Filter,
  Eye,
  Clock,
  ShieldAlert,
  PlusCircle,
  XCircle,
  FileText,
  AlertCircle,
  Activity,
  CheckCircle2,
  RefreshCw,
  ChevronDown,
  ChevronUp,
  MapPin,
  Database,
  User,
  Cpu,
  Layers,
  ArrowUpRight,
  TrendingUp
} from 'lucide-react';
import useSecurityStore from '../../store/useSecurityStore';

const SecurityAlerts = () => {
  const { alerts = [], cameras = [], resolveAlert, acknowledgeAlert, triggerSimulatedAlert } = useSecurityStore();

  // Core search and filters state
  const [searchTerm, setSearchTerm] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [cameraFilter, setCameraFilter] = useState('All');
  const [selectedAlert, setSelectedAlert] = useState(null);

  // Advanced filters drawer state
  const [isFilterExpanded, setIsFilterExpanded] = useState(false);
  const [aiModelFilter, setAiModelFilter] = useState('All');
  const [operatorFilter, setOperatorFilter] = useState('All');
  const [timeRangeFilter, setTimeRangeFilter] = useState('All');

  // Simulator Modal state
  const [showSimModal, setShowSimModal] = useState(false);
  const [simCamera, setSimCamera] = useState('cam-1');
  const [simThreat, setSimThreat] = useState('Unauthorized Access');

  // Auto-refresh / Sync state
  const [secondsSinceUpdate, setSecondsSinceUpdate] = useState(0);
  const [isSyncing, setIsSyncing] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setSecondsSinceUpdate((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  // Sync pulse simulation when alert list length changes
  useEffect(() => {
    setIsSyncing(true);
    const timer = setTimeout(() => {
      setIsSyncing(false);
      setSecondsSinceUpdate(0);
    }, 600);
    return () => clearTimeout(timer);
  }, [alerts.length]);

  // Force clear selectedAlert if it is no longer in the filtered set
  useEffect(() => {
    if (selectedAlert) {
      const stillExists = alerts.some(a => a.id === selectedAlert.id);
      if (!stillExists) {
        setSelectedAlert(null);
      } else {
        // Update selected alert reference to capture state changes (e.g. status resolved)
        const updated = alerts.find(a => a.id === selectedAlert.id);
        setSelectedAlert(updated);
      }
    }
  }, [alerts, selectedAlert]);

  // Helper functions for static/mock details logic
  const getAlertMetadata = (alert) => {
    if (!alert) return {};
    // Stable pseudorandom fields based on alert id so details are consistent
    const code = alert.id.charCodeAt(alert.id.length - 1) || 0;
    const confidence = alert.confidence || (92.5 + (code % 7) * 0.9).toFixed(1) + '%';
    const aiModel = alert.aiModel || (code % 3 === 0 ? 'YOLOv8-Nano' : code % 3 === 1 ? 'YOLOv8-X' : 'ResNet-Face-v2');
    const operator = alert.operator || (code % 3 === 0 ? 'Officer Davis' : code % 3 === 1 ? 'Officer Chen' : 'Agent AI-Core');
    const objectDetected = alert.objectDetected || (
      alert.event === 'Unauthorized Access' ? 'Person (Intruder)' :
        alert.event === 'Face Match Detected' ? 'Blacklisted Face Profile' :
          alert.event === 'Suspicious Activity' ? 'Unattended Bag/Package' : 'Motion Signature'
    );
    return { confidence, aiModel, operator, objectDetected };
  };

  const getTimelineEvents = (alert) => {
    if (!alert) return [];
    const meta = getAlertMetadata(alert);
    const baseTime = new Date(alert.timestamp).getTime();

    const events = [
      { time: new Date(baseTime - 12000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }), text: 'Sensors detected boundary crossing' },
      { time: new Date(baseTime - 8000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }), text: `Frame analysis routed to ${meta.aiModel}` },
      { time: new Date(baseTime - 4000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }), text: `AI Flagged: ${meta.objectDetected} (${meta.confidence} confidence)` },
      { time: new Date(baseTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }), text: `Alert generated in Active state` }
    ];

    if (alert.status === 'Acknowledged') {
      events.push({
        time: new Date(baseTime + 30000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        text: `Operator ${meta.operator} acknowledged event`
      });
    } else if (alert.status === 'Resolved') {
      events.push({
        time: new Date(baseTime + 30000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        text: `Operator ${meta.operator} acknowledged event`
      });
      events.push({
        time: new Date(baseTime + 60000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        text: 'Threat mitigated. Camera returned to default security scan'
      });
    }

    return events;
  };

  // Filter alerts based on search and drawer filters
  const filteredAlerts = alerts.filter((alert) => {
    if (!alert) return false;
    const meta = getAlertMetadata(alert);

    const eventName = alert.event || '';
    const cameraName = alert.camera || '';
    const detailsText = alert.details || '';

    const matchesSearch =
      eventName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      cameraName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      detailsText.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesPriority = priorityFilter === 'All' || alert.priority === priorityFilter;
    const matchesStatus = statusFilter === 'All' || alert.status === statusFilter;
    const matchesCamera = cameraFilter === 'All' || alert.camera === cameraFilter;

    // Advanced Filters
    const matchesAiModel = aiModelFilter === 'All' || meta.aiModel === aiModelFilter;
    const matchesOperator = operatorFilter === 'All' || meta.operator === operatorFilter;

    let matchesTimeRange = true;
    if (timeRangeFilter !== 'All') {
      const diffMs = Date.now() - new Date(alert.timestamp).getTime();
      const diffMin = diffMs / (1000 * 60);
      if (timeRangeFilter === '15m') matchesTimeRange = diffMin <= 15;
      else if (timeRangeFilter === '1h') matchesTimeRange = diffMin <= 60;
      else if (timeRangeFilter === '24h') matchesTimeRange = diffMin <= 1440;
    }

    return matchesSearch && matchesPriority && matchesStatus && matchesCamera && matchesAiModel && matchesOperator && matchesTimeRange;
  });

  const getPriorityStyles = (priority) => {
    const defaultStyle = {
      bg: 'bg-blue-50 border-blue-200 text-blue-700',
      badge: 'bg-blue-50 border-blue-200 text-blue-700',
      dot: 'bg-blue-500',
      border: 'border-l-4 border-l-blue-500'
    };
    if (!priority) return defaultStyle;
    switch (priority.toLowerCase()) {
      case 'critical':
        return {
          bg: 'bg-red-50 border-red-200 text-red-750',
          badge: 'bg-red-50 border-red-200 text-red-750',
          dot: 'bg-red-500',
          border: 'border-l-4 border-l-red-500'
        };
      case 'medium':
        return {
          bg: 'bg-amber-50 border-amber-200 text-amber-750',
          badge: 'bg-amber-50 border-amber-200 text-amber-750',
          dot: 'bg-amber-500',
          border: 'border-l-4 border-l-amber-500'
        };
      case 'low':
      default:
        return defaultStyle;
    }
  };

  const getStatusStyles = (status) => {
    if (!status) return 'bg-emerald-50 border-emerald-250 text-emerald-700';
    switch (status.toLowerCase()) {
      case 'active':
        return 'bg-red-50 border-red-200 text-red-600';
      case 'acknowledged':
        return 'bg-amber-50 border-amber-200 text-amber-750';
      case 'resolved':
      default:
        return 'bg-emerald-50 border-emerald-200 text-emerald-600';
    }
  };

  const handleSimulateSubmit = () => {
    triggerSimulatedAlert(simCamera, simThreat);
    setShowSimModal(false);
  };

  // Card metric counts
  const unresolvedCriticals = alerts.filter(a => a && a.priority === 'Critical' && a.status !== 'Resolved').length;
  const activeEvents = alerts.filter(a => a && a.status === 'Active').length;
  const acknowledgedEvents = alerts.filter(a => a && a.status === 'Acknowledged').length;

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6 text-[#111827] pb-12 font-sans"
    >
      {/* Breadcrumb Navigation */}
      <div className="text-[10px] font-bold text-[#6B7280] uppercase tracking-widest flex items-center gap-1.5 select-none">
        <span>Dashboard</span>
        <span className="text-[#9CA3AF]">&bull;</span>
        <span>Security</span>
        <span className="text-[#9CA3AF]">&bull;</span>
        <span className="text-[#FF8A00]">Alerts Hub</span>
      </div>

      {/* Title Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-gray-200 pb-6">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-orange-50 rounded-xl flex items-center justify-center border border-orange-100 shadow-sm">
            <AlertTriangle className="w-6 h-6 text-[#FF8A00]" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-gray-900">
              Threat Alerts Hub
            </h1>
            <p className="text-[#6B7280] text-sm">
              Real-time Event Management and Edge-AI Incident Processing
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 self-start md:self-auto">
          {/* Auto Refresh & Sync status */}
          <div className="text-[10px] font-mono font-bold bg-white border border-gray-200 px-3 py-2 rounded-xl text-[#6B7280] flex items-center gap-2 shadow-sm">
            <RefreshCw className={`w-3.5 h-3.5 text-[#FF8A00] ${isSyncing ? 'animate-spin' : ''}`} />
            <span>SYNC ACTIVE &bull; LAST UPDATED {secondsSinceUpdate}S AGO</span>
          </div>

          <button
            onClick={() => setShowSimModal(true)}
            className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-[#FF8A00] to-[#FFA733] hover:from-[#FFA733] hover:to-[#FF8A00] border border-transparent rounded-xl text-sm font-semibold text-white shadow-md shadow-orange-500/10 hover:shadow-orange-500/20 transition-all cursor-pointer"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Simulate Threat Event</span>
          </button>
        </div>
      </div>

      {/* Enhanced Metric Cards with Telemetry Sparklines */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">

        {/* Card 1: Unresolved Criticals */}
        <div className="bg-white border border-gray-200 rounded-2xl p-5 relative overflow-hidden shadow-sm flex flex-col justify-between h-[125px]">
          <div className="flex items-start justify-between">
            <div>
              <span className="text-[10px] font-bold text-[#6B7280] uppercase tracking-wider block mb-1">Unresolved Criticals</span>
              <h2 className="text-2xl font-black text-gray-900">{unresolvedCriticals}</h2>
            </div>
            <div className="w-8 h-8 bg-red-50 rounded-lg flex items-center justify-center border border-red-100">
              <ShieldAlert className="w-4.5 h-4.5 text-red-550" />
            </div>
          </div>
          <div className="flex items-center justify-between border-t border-gray-100 pt-2 text-[10px] font-medium text-gray-400">
            <span className="text-red-500 font-bold flex items-center gap-0.5">
              <TrendingUp className="w-3 h-3" /> +12% hr
            </span>
            <svg className="w-14 h-5 text-red-550" viewBox="0 0 100 30" fill="none">
              <path d="M0,25 Q15,5 30,20 T60,8 T100,10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
        </div>

        {/* Card 2: Active Events */}
        <div className="bg-white border border-gray-200 rounded-2xl p-5 relative overflow-hidden shadow-sm flex flex-col justify-between h-[125px]">
          <div className="flex items-start justify-between">
            <div>
              <span className="text-[10px] font-bold text-[#6B7280] uppercase tracking-wider block mb-1">Active Events</span>
              <h2 className="text-2xl font-black text-gray-900">{activeEvents}</h2>
            </div>
            <div className="w-8 h-8 bg-orange-50 rounded-lg flex items-center justify-center border border-orange-100">
              <Activity className="w-4.5 h-4.5 text-[#FF8A00]" />
            </div>
          </div>
          <div className="flex items-center justify-between border-t border-gray-100 pt-2 text-[10px] font-medium text-gray-400">
            <span className="text-emerald-600 font-bold flex items-center gap-0.5">
              ● Live Monitoring
            </span>
            <svg className="w-14 h-5 text-[#FF8A00]" viewBox="0 0 100 30" fill="none">
              <path d="M0,15 L20,15 L30,5 L40,25 L50,15 L100,15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
        </div>

        {/* Card 3: Acknowledged */}
        <div className="bg-white border border-gray-200 rounded-2xl p-5 relative overflow-hidden shadow-sm flex flex-col justify-between h-[125px]">
          <div className="flex items-start justify-between">
            <div>
              <span className="text-[10px] font-bold text-[#6B7280] uppercase tracking-wider block mb-1">Acknowledged</span>
              <h2 className="text-2xl font-black text-gray-900">{acknowledgedEvents}</h2>
            </div>
            <div className="w-8 h-8 bg-amber-50 rounded-lg flex items-center justify-center border border-amber-100">
              <Clock className="w-4.5 h-4.5 text-amber-550" />
            </div>
          </div>
          <div className="flex items-center justify-between border-t border-gray-100 pt-2 text-[10px] font-medium text-gray-400">
            <span>Investigation rate</span>
            <svg className="w-14 h-5 text-amber-500" viewBox="0 0 100 30" fill="none">
              <path d="M0,25 Q20,10 40,22 T80,10 T100,12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
        </div>

        {/* Card 4: Detection Accuracy */}
        <div className="bg-white border border-gray-200 rounded-2xl p-5 relative overflow-hidden shadow-sm flex flex-col justify-between h-[125px]">
          <div className="flex items-start justify-between">
            <div>
              <span className="text-[10px] font-bold text-[#6B7280] uppercase tracking-wider block mb-1">Detection Accuracy</span>
              <h2 className="text-2xl font-black text-[#FF8A00]">98.4%</h2>
            </div>
            <div className="w-8 h-8 bg-emerald-50 rounded-lg flex items-center justify-center border border-emerald-100">
              <CheckCircle2 className="w-4.5 h-4.5 text-emerald-600" />
            </div>
          </div>
          <div className="flex items-center justify-between border-t border-gray-100 pt-2 text-[10px] font-medium text-gray-400">
            <span className="text-emerald-600 font-bold">+0.2% vs yesterday</span>
            <svg className="w-14 h-5 text-emerald-550" viewBox="0 0 100 30" fill="none">
              <path d="M0,10 L30,10 L60,8 L100,5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
        </div>

        {/* Card 5: AI Inference Load */}
        <div className="bg-white border border-gray-200 rounded-2xl p-5 relative overflow-hidden shadow-sm flex flex-col justify-between h-[125px]">
          <div className="flex items-start justify-between">
            <div>
              <span className="text-[10px] font-bold text-[#6B7280] uppercase tracking-wider block mb-1">AI Inference Load</span>
              <h2 className="text-2xl font-black text-gray-900">84.2%</h2>
            </div>
            <div className="w-8 h-8 bg-blue-50 rounded-lg flex items-center justify-center border border-blue-100">
              <Cpu className="w-4.5 h-4.5 text-blue-600" />
            </div>
          </div>
          <div className="flex items-center justify-between border-t border-gray-100 pt-2 text-[10px] font-medium text-gray-400">
            <span className="text-amber-500 font-semibold animate-pulse">Nominal Surge</span>
            <svg className="w-14 h-5 text-blue-550" viewBox="0 0 100 30" fill="none">
              <path d="M0,28 L15,10 L30,25 L45,5 L60,20 L75,8 L100,12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
        </div>

      </div>

      {/* Filter Panel & Expandable Drawer */}
      <div className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden transition-all duration-300">

        {/* Top Search bar */}
        <div className="p-4 flex flex-col md:flex-row gap-4 items-center justify-between">
          <div className="relative w-full md:flex-1">
            <Search className="w-4 h-4 text-[#9CA3AF] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by event, camera source, object, or details..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-[#F5F6FA] border border-gray-200 hover:border-gray-300 focus:border-[#FF8A00] rounded-xl py-2 px-10 text-sm text-[#111827] placeholder-[#9CA3AF] focus:outline-none transition-colors"
            />
          </div>

          <div className="flex items-center gap-3 w-full md:w-auto">
            <button
              onClick={() => setIsFilterExpanded(!isFilterExpanded)}
              className={`flex items-center gap-2 px-4 py-2 border rounded-xl text-xs font-semibold transition-all cursor-pointer ${isFilterExpanded
                  ? 'border-[#FF8A00] text-[#FF8A00] bg-orange-50/30'
                  : 'border-gray-200 text-gray-700 hover:bg-gray-50'
                }`}
            >
              <Filter className="w-3.5 h-3.5" />
              <span>Advanced Filters</span>
              {isFilterExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>

        {/* Drawer Content */}
        <AnimatePresence>
          {isFilterExpanded && (
            <motion.div
              initial={{ height: 0 }}
              animate={{ height: 'auto' }}
              exit={{ height: 0 }}
              className="border-t border-gray-150 bg-gray-50/50 overflow-hidden"
            >
              <div className="p-6 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 text-xs">

                {/* Severity */}
                <div className="space-y-1.5">
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-[#6B7280]">Severity</label>
                  <select
                    value={priorityFilter}
                    onChange={(e) => setPriorityFilter(e.target.value)}
                    className="w-full bg-white border border-gray-200 text-gray-800 rounded-lg p-2 focus:border-[#FF8A00] focus:outline-none"
                  >
                    <option value="All">All Priorities</option>
                    <option value="Critical">Critical</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                  </select>
                </div>

                {/* Camera */}
                <div className="space-y-1.5">
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-[#6B7280]">Camera Source</label>
                  <select
                    value={cameraFilter}
                    onChange={(e) => setCameraFilter(e.target.value)}
                    className="w-full bg-white border border-gray-200 text-gray-800 rounded-lg p-2 focus:border-[#FF8A00] focus:outline-none"
                  >
                    <option value="All">All Cameras</option>
                    {Array.from(new Set(alerts.map((a) => a?.camera).filter(Boolean))).map((cam) => (
                      <option key={cam} value={cam}>{cam}</option>
                    ))}
                  </select>
                </div>

                {/* Time Range */}
                <div className="space-y-1.5">
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-[#6B7280]">Time Range</label>
                  <select
                    value={timeRangeFilter}
                    onChange={(e) => setTimeRangeFilter(e.target.value)}
                    className="w-full bg-white border border-gray-200 text-gray-800 rounded-lg p-2 focus:border-[#FF8A00] focus:outline-none"
                  >
                    <option value="All">Any Time</option>
                    <option value="15m">Last 15 Minutes</option>
                    <option value="1h">Last Hour</option>
                    <option value="24h">Last 24 Hours</option>
                  </select>
                </div>

                {/* AI Model */}
                <div className="space-y-1.5">
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-[#6B7280]">AI Model</label>
                  <select
                    value={aiModelFilter}
                    onChange={(e) => setAiModelFilter(e.target.value)}
                    className="w-full bg-white border border-gray-200 text-gray-800 rounded-lg p-2 focus:border-[#FF8A00] focus:outline-none"
                  >
                    <option value="All">All Models</option>
                    <option value="YOLOv8-Nano">YOLOv8-Nano</option>
                    <option value="YOLOv8-X">YOLOv8-X</option>
                    <option value="ResNet-Face-v2">ResNet-Face-v2</option>
                  </select>
                </div>

                {/* Assigned Operator */}
                <div className="space-y-1.5">
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-[#6B7280]">Operator</label>
                  <select
                    value={operatorFilter}
                    onChange={(e) => setOperatorFilter(e.target.value)}
                    className="w-full bg-white border border-gray-200 text-gray-800 rounded-lg p-2 focus:border-[#FF8A00] focus:outline-none"
                  >
                    <option value="All">All Operators</option>
                    <option value="Officer Davis">Officer Davis</option>
                    <option value="Officer Chen">Officer Chen</option>
                    <option value="Agent AI-Core">Agent AI-Core</option>
                  </select>
                </div>

                {/* Alert Status */}
                <div className="space-y-1.5">
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-[#6B7280]">Status</label>
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="w-full bg-white border border-gray-200 text-gray-800 rounded-lg p-2 focus:border-[#FF8A00] focus:outline-none"
                  >
                    <option value="All">All Statuses</option>
                    <option value="Active">Active</option>
                    <option value="Acknowledged">Acknowledged</option>
                    <option value="Resolved">Resolved</option>
                  </select>
                </div>

              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Main Grid View: Alert Cards & Dynamic Details Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">

        {/* Alerts List */}
        <div className="lg:col-span-2 space-y-4 max-h-[65vh] overflow-y-auto pr-2 custom-scrollbar">
          {filteredAlerts.length === 0 ? (
            <div className="border border-gray-200 bg-white rounded-2xl p-12 text-center text-[#9CA3AF]">
              <AlertCircle className="w-12 h-12 mx-auto mb-3 text-[#9CA3AF]" />
              <p className="text-sm font-medium">No threat incidents found matching your query.</p>
            </div>
          ) : (
            filteredAlerts.map((alert) => {
              if (!alert) return null;
              const styles = getPriorityStyles(alert.priority);
              const isSelected = selectedAlert?.id === alert.id;
              const meta = getAlertMetadata(alert);
              const isLive = alert.status === 'Active';

              return (
                <div
                  key={alert.id}
                  onClick={() => setSelectedAlert(alert)}
                  className={`p-4 rounded-2xl border transition-all duration-300 cursor-pointer flex flex-col md:flex-row gap-4 bg-white relative ${styles.border} ${isSelected
                      ? 'border-[#FF8A00] bg-orange-50/5 shadow-[0_10px_30px_rgba(255,138,0,0.06)] ring-1 ring-[#FF8A00]/20'
                      : 'border-gray-200 hover:border-gray-300 hover:shadow-md'
                    }`}
                >

                  {/* Visual AI Bounding Box Thumbnail */}
                  <div className="w-20 h-20 rounded-xl bg-slate-950 flex-shrink-0 relative overflow-hidden border border-gray-200 flex items-center justify-center select-none">
                    {/* Bouncing radar sweep lines */}
                    <div className="absolute inset-0 bg-gradient-to-b from-transparent via-orange-500/10 to-transparent animate-pulse" />

                    <svg className="w-10 h-10 text-slate-800" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1">
                      <rect x="4" y="4" width="16" height="16" rx="2" />
                      <circle cx="12" cy="10" r="3" />
                      <path d="M6 20c0-2 2-4 6-4s6 2 6 4" />
                    </svg>

                    {/* Visual bounding box target */}
                    <div className={`absolute border-2 ${alert.priority === 'Critical' ? 'border-red-500' : 'border-amber-500'
                      } rounded`} style={{ top: '15%', left: '20%', width: '60%', height: '65%' }} />

                    {/* Bounding box confidence overlay tag */}
                    <span className="absolute bottom-1 right-1 text-[8px] font-mono text-white bg-black/60 px-1 rounded scale-90 leading-none">
                      {meta.confidence}
                    </span>
                  </div>

                  {/* Incident Metadata Content */}
                  <div className="flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h4 className="font-bold text-gray-900 text-sm sm:text-base leading-snug">{alert.event}</h4>

                        {/* Live indicators */}
                        {isLive && (
                          <span className="inline-flex items-center gap-1 bg-red-100 border border-red-200 text-red-650 px-2 py-0.5 rounded text-[8px] font-extrabold tracking-wider uppercase animate-pulse">
                            <span className="w-1.5 h-1.5 rounded-full bg-red-550" />
                            <span>LIVE EVENT</span>
                          </span>
                        )}

                        <span className={`px-2 py-0.5 rounded text-[9px] font-bold border tracking-wide uppercase ${styles.badge}`}>
                          {alert.priority}
                        </span>
                        <span className={`px-2 py-0.5 rounded text-[9px] font-bold border tracking-wide uppercase ${getStatusStyles(alert.status)}`}>
                          {alert.status}
                        </span>
                      </div>

                      <p className="text-xs text-[#6B7280] mt-1.5">
                        Target object: <span className="text-gray-900 font-semibold">{meta.objectDetected}</span> &bull; Source: <span className="text-[#FF8A00] font-semibold">{alert.camera}</span>
                      </p>
                    </div>

                    <div className="flex items-center justify-between mt-3 text-[10px] text-gray-400 font-semibold uppercase tracking-wider">
                      <span>{new Date(alert.timestamp).toLocaleTimeString()}</span>
                      <div className="flex items-center gap-2">
                        {alert.status === 'Active' && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              acknowledgeAlert(alert.id);
                            }}
                            className="px-2 py-1 bg-white border border-gray-200 hover:border-[#FF8A00] hover:bg-orange-50/20 text-[#111827] rounded-lg transition-all cursor-pointer"
                          >
                            Ack
                          </button>
                        )}
                        {alert.status !== 'Resolved' && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              resolveAlert(alert.id);
                            }}
                            className="px-2 py-1 bg-[#FF8A00] hover:bg-[#FFA733] text-white rounded-lg transition-all cursor-pointer shadow-sm"
                          >
                            Resolve
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                </div>
              );
            })
          )}
        </div>

        {/* Right Incident Details Panel */}
        <div className="lg:col-span-1">
          <AnimatePresence mode="wait">
            {selectedAlert ? (
              (() => {
                const meta = getAlertMetadata(selectedAlert);
                const timeline = getTimelineEvents(selectedAlert);

                return (
                  <motion.div
                    key={selectedAlert.id}
                    initial={{ opacity: 0, x: 20, scale: 0.98 }}
                    animate={{ opacity: 1, x: 0, scale: 1 }}
                    exit={{ opacity: 0, x: 20, scale: 0.98 }}
                    transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                    className="bg-white border border-gray-200 rounded-3xl p-6 space-y-6 shadow-sm relative overflow-hidden"
                  >
                    {/* Top bar header */}
                    <div className="flex justify-between items-start border-b border-gray-150 pb-4">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] text-[#9CA3AF] font-bold uppercase tracking-wider">SEC_NODE // {selectedAlert.id.toUpperCase()}</span>
                          {selectedAlert.status === 'Active' && (
                            <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                          )}
                        </div>
                        <h3 className="text-lg font-bold text-gray-950 mt-1">{selectedAlert.event}</h3>
                      </div>
                      <button
                        onClick={() => setSelectedAlert(null)}
                        className="text-[#9CA3AF] hover:text-[#6B7280] p-1 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer"
                      >
                        <XCircle className="w-5 h-5" />
                      </button>
                    </div>

                    {/* AI Bounding Box Camera Scan Frame */}
                    <div className="w-full h-44 rounded-2xl bg-slate-950 relative overflow-hidden border border-gray-200 flex items-center justify-center select-none shadow-inner">
                      {/* Scanning radar sweep lines */}
                      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-orange-500/5 to-transparent animate-scan" style={{ backgroundSize: '100% 4px' }} />

                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="w-full h-px bg-white/5" />
                        <div className="h-full w-px bg-white/5" />
                      </div>

                      <svg className="w-20 h-20 text-slate-900" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="0.75">
                        <rect x="3" y="3" width="18" height="18" rx="2" />
                        <circle cx="12" cy="10" r="4" />
                        <path d="M5 20c0-3 3-5 7-5s7 2 7 5" />
                      </svg>

                      {/* Interactive red neon tracking box */}
                      <div className={`absolute border-2 ${selectedAlert.priority === 'Critical' ? 'border-red-500 shadow-[0_0_10px_rgba(239,68,68,0.25)]' : 'border-amber-500 shadow-[0_0_10px_rgba(245,158,11,0.25)]'
                        } rounded`} style={{ top: '22%', left: '30%', width: '40%', height: '58%' }}>
                        <div className={`absolute -top-5 left-0 px-1 py-0.5 text-[8px] font-mono font-bold text-white rounded whitespace-nowrap ${selectedAlert.priority === 'Critical' ? 'bg-red-500' : 'bg-amber-500'
                          }`}>
                          {selectedAlert.event.toUpperCase()} // {meta.confidence}
                        </div>
                      </div>

                      {/* Camera details overlays */}
                      <span className="absolute top-3 left-3 text-[9px] font-mono text-gray-500 tracking-wide">CAM_SOURCE: {selectedAlert.camera.toUpperCase()}</span>
                      <span className="absolute top-3 right-3 text-[9px] font-mono text-gray-500">MODE: EDGE_SURVEILLANCE</span>
                      <span className="absolute bottom-3 left-3 text-[9px] font-mono text-gray-500 flex items-center gap-1">
                        <Cpu className="w-3 h-3 text-[#FF8A00]" />
                        <span>{meta.aiModel}</span>
                      </span>
                      <span className="absolute bottom-3 right-3 text-[9px] font-mono text-red-500 font-bold animate-pulse flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-red-550" />
                        <span>LIVE RAW FEED</span>
                      </span>
                    </div>

                    {/* Operational Telemetry Metrics */}
                    <div className="grid grid-cols-2 gap-3 text-xs">
                      <div className="p-3 rounded-xl bg-gray-50 border border-gray-150">
                        <span className="text-[#6B7280] block font-bold text-[10px] uppercase tracking-wider mb-1">AI Inference Model</span>
                        <span className="text-gray-900 font-bold block">{meta.aiModel}</span>
                        <span className="text-[10px] text-gray-400 mt-0.5 block">Confidence Threshold: 90%</span>
                      </div>

                      <div className="p-3 rounded-xl bg-gray-50 border border-gray-150">
                        <span className="text-[#6B7280] block font-bold text-[10px] uppercase tracking-wider mb-1">Assigned Operator</span>
                        <span className="text-gray-900 font-bold block">{meta.operator}</span>
                        <span className="text-[10px] text-gray-400 mt-0.5 block">Active Node Command</span>
                      </div>
                    </div>

                    {/* Log description */}
                    <div className="space-y-1.5">
                      <span className="text-[10px] text-[#6B7280] font-bold uppercase tracking-wider block">Threat Summary Logs</span>
                      <p className="text-xs text-gray-800 bg-[#F5F6FA] p-3.5 rounded-xl border border-gray-200 font-mono leading-relaxed">
                        {selectedAlert.details || 'No active descriptions recorded.'}
                      </p>
                    </div>

                    {/* Event Chronology Timeline */}
                    <div className="space-y-3 pt-2">
                      <span className="text-[10px] text-[#6B7280] font-bold uppercase tracking-wider block border-b border-gray-100 pb-1.5">Event Chronological Steps</span>
                      <div className="space-y-3 font-mono text-[10px] pl-2 border-l border-gray-150">
                        {timeline.map((evt, idx) => (
                          <div key={idx} className="relative pl-4">
                            <span className="absolute -left-[12.5px] top-1 w-1.5 h-1.5 rounded-full bg-gray-300 border border-white" />
                            <div className="text-gray-400 font-bold">{evt.time}</div>
                            <div className="text-gray-700 mt-0.5">{evt.text}</div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Actions */}
                    {selectedAlert.status !== 'Resolved' && (
                      <div className="pt-4 border-t border-gray-150 flex gap-3">
                        {selectedAlert.status === 'Active' && (
                          <button
                            onClick={() => acknowledgeAlert(selectedAlert.id)}
                            className="flex-1 bg-white border border-gray-200 hover:border-orange-200 hover:bg-orange-50/10 text-gray-850 py-2.5 rounded-xl text-xs font-semibold tracking-wide transition-all cursor-pointer shadow-sm"
                          >
                            Acknowledge
                          </button>
                        )}
                        <button
                          onClick={() => {
                            resolveAlert(selectedAlert.id);
                          }}
                          className="flex-1 bg-gradient-to-r from-[#FF8A00] to-[#FFA733] hover:from-[#FFA733] hover:to-[#FF8A00] text-white py-2.5 rounded-xl text-xs font-bold tracking-wide shadow-md shadow-orange-500/10 transition-all cursor-pointer"
                        >
                          Resolve Threat
                        </button>
                      </div>
                    )}
                  </motion.div>
                );
              })()
            ) : (
              <div className="bg-white border border-gray-200 border-dashed rounded-3xl p-10 text-center text-[#9CA3AF] shadow-sm select-none">
                <FileText className="w-10 h-10 mx-auto mb-3 text-[#9CA3AF]" />
                <h4 className="font-bold text-gray-900 text-sm mb-1">Telemetry Disconnected</h4>
                <p className="text-xs max-w-xs mx-auto leading-relaxed">Select an active threat incident from the operations list to load real-time camera frames, chronological sensor logs, and system resolution actions.</p>
              </div>
            )}
          </AnimatePresence>
        </div>

      </div>

      {/* Threat Simulator Modal */}
      {showSimModal && (
        <div className="fixed inset-0 bg-gray-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white border border-gray-250 rounded-2xl w-full max-w-md p-6 shadow-2xl">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-bold text-gray-950 flex items-center gap-2">
                <ShieldAlert className="w-5 h-5 text-[#FF8A00]" />
                <span>Simulate Threat Event</span>
              </h3>
              <button
                onClick={() => setShowSimModal(false)}
                className="text-[#9CA3AF] hover:text-[#6B7280] p-1 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 mb-6">
              <div className="space-y-1.5">
                <label className="text-[10px] text-[#6B7280] font-bold uppercase tracking-wider block">Target Camera Feed</label>
                <select
                  value={simCamera}
                  onChange={(e) => setSimCamera(e.target.value)}
                  className="w-full bg-[#F5F6FA] border border-gray-200 text-[#111827] text-sm rounded-xl p-3 focus:outline-none focus:border-[#FF8A00] cursor-pointer font-medium"
                >
                  {cameras.map((c) => (
                    <option key={c.id} value={c.id} disabled={c.status === 'offline'}>
                      {c.name} {c.status === 'offline' ? '(Offline)' : ''}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] text-[#6B7280] font-bold uppercase tracking-wider block">Threat Signature Type</label>
                <select
                  value={simThreat}
                  onChange={(e) => setSimThreat(e.target.value)}
                  className="w-full bg-[#F5F6FA] border border-gray-200 text-[#111827] text-sm rounded-xl p-3 focus:outline-none focus:border-[#FF8A00] cursor-pointer font-medium"
                >
                  <option value="Unauthorized Access">Unauthorized Access (Critical)</option>
                  <option value="Motion Detection">Motion Detection (Low)</option>
                  <option value="Face Match Detected">Face Match Detected (Medium)</option>
                  <option value="Suspicious Activity">Suspicious Activity (Critical)</option>
                </select>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setShowSimModal(false)}
                className="flex-1 bg-white border border-gray-200 text-[#6B7280] hover:bg-gray-50 py-2.5 rounded-xl text-sm font-semibold transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleSimulateSubmit}
                className="flex-1 bg-[#FF8A00] hover:bg-[#FFA733] text-white py-2.5 rounded-xl text-sm font-semibold transition-colors shadow-md shadow-orange-500/10 cursor-pointer"
              >
                Trigger Incident
              </button>
            </div>
          </div>
        </div>
      )}
    </motion.div>
  );
};

export default SecurityAlerts;
