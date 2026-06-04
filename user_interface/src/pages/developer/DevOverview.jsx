import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  AreaChart, Area, ResponsiveContainer, Tooltip,
  LineChart, Line, CartesianGrid, XAxis, YAxis
} from 'recharts';
import {
  Server, Cpu, Activity, Rocket, Radio, ShieldCheck,
  TrendingUp, TrendingDown, Thermometer, MemoryStick,
  Zap, AlertTriangle, CheckCircle2, XCircle, Clock,
  ArrowRight, RefreshCw, Wifi
} from 'lucide-react';
import useDashboardStore from '../../store/useDashboardStore';

/* ── helpers ────────────────────────────────────────────────── */
const v = { hidden: { opacity: 0, y: 16 }, visible: { opacity: 1, y: 0 } };
const c = { hidden: {}, visible: { transition: { staggerChildren: 0.06 } } };

const rand = (min, max) => Math.random() * (max - min) + min;
const genSeries = (len, base, spread) =>
  Array.from({ length: len }, (_, i) => ({
    t: i,
    v: Math.max(0, Math.min(100, base + (Math.random() - 0.5) * spread)),
  }));

/* ── static mock data ───────────────────────────────────────── */
const NODES = [
  { id: 'na', name: 'Edge Node A', loc: 'Main Warehouse', ip: '192.168.1.101', status: 'online',  cpu: 62, gpu: 84, ram: 71, temp: 68, lat: 12, uptime: '14d 6h', fps: 47, models: ['YOLOv8', 'FaceNet'] },
  { id: 'nb', name: 'Edge Node B', loc: 'Perimeter East',  ip: '192.168.1.102', status: 'online',  cpu: 44, gpu: 61, ram: 58, temp: 54, lat:  9, uptime: '5d 11h', fps: 31, models: ['LPRNet'] },
  { id: 'wh', name: 'Warehouse Node', loc: 'Zone B',      ip: '192.168.1.103', status: 'warning', cpu: 78, gpu: 93, ram: 88, temp: 82, lat: 38, uptime: '2d 4h',  fps: 18, models: ['ResNet50'] },
  { id: 'fc', name: 'Factory Node',  loc: 'Factory Floor', ip: '192.168.1.104', status: 'offline', cpu:  0, gpu:  0, ram:  0, temp: 28, lat:  0, uptime: '—',       fps:  0, models: [] },
];

const MODELS = [
  { id: 'y8',  name: 'YOLOv8-Nano', ver: 'v2.1.0', runtime: 'TensorRT', node: 'Edge Node A',    status: 'running',   fps: 47.2, lat: 21, load: 84, infer: '1.45M', health: 'Healthy' },
  { id: 'fn',  name: 'FaceNet',     ver: 'v1.4.2', runtime: 'ONNX',      node: 'Edge Node A',    status: 'running',   fps: 15.0, lat: 67, load: 45, infer: '340K',  health: 'Healthy' },
  { id: 'lr',  name: 'LPRNet',      ver: 'v3.0.0', runtime: 'TensorRT', node: 'Edge Node B',    status: 'deploying', fps:  0,   lat:  0, load:  0, infer: '—',     health: 'Deploying' },
  { id: 'r50', name: 'ResNet50',    ver: 'v1.0.3', runtime: 'ONNX',      node: 'Warehouse Node', status: 'running',   fps: 12.8, lat: 78, load: 31, infer: '89K',   health: 'Warning' },
];

const EVENTS = [
  { id: 1, sev: 'critical', cat: 'Security',  msg: 'Unauthorized person — Loading Dock',      src: 'FaceNet / cam-2',       time: '14:24:40' },
  { id: 2, sev: 'info',     cat: 'Deploy',    msg: 'LPRNet v3.0.0 deployment started',         src: 'Deploy Engine',         time: '14:20:00' },
  { id: 3, sev: 'warning',  cat: 'Infra',     msg: 'Warehouse Node GPU temp: 82 °C',           src: 'Thermal Monitor',       time: '14:18:32' },
  { id: 4, sev: 'warning',  cat: 'Runtime',   msg: 'Batch latency spike on YOLOv8-Nano (38ms)', src: 'Runtime Engine',       time: '14:15:20' },
  { id: 5, sev: 'critical', cat: 'Infra',     msg: 'Factory Node went offline',                src: 'Node Monitor',          time: '13:55:00' },
  { id: 6, sev: 'info',     cat: 'Security',  msg: 'Security audit log flushed',               src: 'Log Manager',           time: '14:10:00' },
];

/* ── sub-components ─────────────────────────────────────────── */
const Sparkline = ({ data, color }) => (
  <ResponsiveContainer width="100%" height={44}>
    <AreaChart data={data} margin={{ top: 2, right: 0, left: 0, bottom: 0 }}>
      <defs>
        <linearGradient id={`sg${color.replace('#','')}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="5%"  stopColor={color} stopOpacity={0.22} />
          <stop offset="95%" stopColor={color} stopOpacity={0} />
        </linearGradient>
      </defs>
      <Area type="monotone" dataKey="v" stroke={color} strokeWidth={1.5}
            fill={`url(#sg${color.replace('#','')})`} dot={false} isAnimationActive={false} />
    </AreaChart>
  </ResponsiveContainer>
);

const KpiCard = ({ icon: Icon, label, value, unit, sub, subUp, color, bg, series, onClick }) => (
  <motion.div variants={v}
    onClick={onClick}
    className={`bg-white border border-gray-200 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all flex flex-col gap-3 ${onClick ? 'cursor-pointer hover:border-[#FF8A00]/40' : ''}`}
  >
    <div className="flex items-start justify-between">
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${bg}`}>
        <Icon className={`w-5 h-5 ${color}`} />
      </div>
      {sub && (
        <span className={`flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full ${
          subUp ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-500'
        }`}>
          {subUp ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
          {sub}
        </span>
      )}
    </div>
    <div>
      <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider mb-0.5">{label}</p>
      <p className="text-2xl font-black text-gray-900">
        {value}<span className="text-sm font-semibold text-gray-400 ml-1">{unit}</span>
      </p>
    </div>
    {series && <Sparkline data={series} color={color.startsWith('text-') ? '#FF8A00' : color} />}
  </motion.div>
);

const NodeRow = ({ node }) => {
  const dot = { online: 'bg-emerald-500 animate-pulse', warning: 'bg-amber-500 animate-pulse', offline: 'bg-red-400' };
  const badge = { online: 'bg-emerald-50 text-emerald-700 border-emerald-200', warning: 'bg-amber-50 text-amber-700 border-amber-200', offline: 'bg-red-50 text-red-600 border-red-200' };
  const Bar = ({ val, col }) => (
    <div className="flex items-center gap-1.5 text-[10px] font-mono text-gray-500 min-w-[60px]">
      <div className="w-14 bg-gray-100 rounded-full h-1.5">
        <div className={`h-1.5 rounded-full ${val > 85 ? 'bg-red-500' : val > 65 ? 'bg-amber-500' : col}`}
             style={{ width: `${Math.min(val, 100)}%`, transition: 'width 0.6s ease' }} />
      </div>
      <span>{Math.round(val)}%</span>
    </div>
  );
  return (
    <div className="flex items-center justify-between py-3 border-b border-gray-100 last:border-0 gap-4 flex-wrap">
      <div className="flex items-center gap-3 min-w-[160px]">
        <span className={`w-2 h-2 rounded-full shrink-0 ${dot[node.status]}`} />
        <div>
          <p className="text-sm font-semibold text-gray-900 leading-none">{node.name}</p>
          <p className="text-[10px] text-gray-400 mt-0.5">{node.loc} · {node.ip}</p>
        </div>
      </div>
      {node.status !== 'offline' ? (
        <div className="flex items-center gap-4 flex-wrap">
          <div className="text-[10px] text-gray-400"><span className="font-bold text-gray-500">CPU</span><Bar val={node.cpu} col="bg-blue-500" /></div>
          <div className="text-[10px] text-gray-400"><span className="font-bold text-gray-500">GPU</span><Bar val={node.gpu} col="bg-[#FF8A00]" /></div>
          <div className="text-[10px] text-gray-400"><span className="font-bold text-gray-500">RAM</span><Bar val={node.ram} col="bg-purple-500" /></div>
          <span className="text-[10px] font-mono text-gray-400 hidden md:block">{node.temp}°C · {node.lat}ms · {node.fps}fps</span>
        </div>
      ) : (
        <span className="text-xs text-gray-400 italic">Node offline — no telemetry</span>
      )}
      <span className={`text-[9px] font-black px-2 py-0.5 rounded-full border shrink-0 ${badge[node.status]}`}>
        {node.status.toUpperCase()}
      </span>
    </div>
  );
};

const SevBadge = ({ sev }) => {
  const s = { critical: 'bg-red-50 text-red-600 border-red-200', warning: 'bg-amber-50 text-amber-600 border-amber-200', info: 'bg-blue-50 text-blue-600 border-blue-200' };
  return <span className={`text-[8px] font-black px-1.5 py-0.5 rounded border shrink-0 ${s[sev]}`}>{sev.toUpperCase()}</span>;
};

/* ── main component ─────────────────────────────────────────── */
const DevOverview = () => {
  const navigate  = useNavigate();
  const { hardwareMetrics } = useDashboardStore();

  const [nodes, setNodes]   = useState(NODES);
  const [sec,   setSec]     = useState(0);
  const [syncing, setSyncing] = useState(false);

  const [cpuSeries, setCpuSeries] = useState(() => genSeries(20, 55, 18));
  const [gpuSeries, setGpuSeries] = useState(() => genSeries(20, 82, 12));
  const [netSeries, setNetSeries] = useState(() => genSeries(20, 45, 28));
  const [ramSeries, setRamSeries] = useState(() => genSeries(20, 68, 10));

  const tick = (s, base, spread) => [
    ...s.slice(1),
    { t: (s[s.length-1]?.t ?? 0) + 1, v: Math.max(0, Math.min(100, base + (Math.random() - 0.5) * spread)) },
  ];

  useEffect(() => {
    const id = setInterval(() => {
      setSec(p => p + 1);
      setCpuSeries(s => tick(s, 55, 18));
      setGpuSeries(s => tick(s, 82, 12));
      setNetSeries(s => tick(s, 45, 28));
      setRamSeries(s => tick(s, 68, 10));
      setNodes(prev => prev.map(n => n.status === 'offline' ? n : {
        ...n,
        cpu: Math.max(10, Math.min(98, n.cpu + (Math.random()-0.5)*6)),
        gpu: Math.max(10, Math.min(99, n.gpu + (Math.random()-0.5)*5)),
        ram: Math.max(20, Math.min(95, n.ram + (Math.random()-0.5)*3)),
        temp: Math.max(30, Math.min(95, n.temp + (Math.random()-0.5)*2)),
        lat: Math.max(1, Math.min(120, n.lat + (Math.random()-0.5)*4)),
      }));
    }, 2000);
    return () => clearInterval(id);
  }, []);

  // sync flash
  const manualSync = () => {
    setSyncing(true);
    setSec(0);
    setTimeout(() => setSyncing(false), 600);
  };

  const onlineCount  = nodes.filter(n => n.status === 'online').length;
  const warningCount = nodes.filter(n => n.status === 'warning').length;
  const avgGpu       = nodes.filter(n => n.status !== 'offline').reduce((a,n) => a + n.gpu, 0) / (nodes.filter(n => n.status !== 'offline').length || 1);
  const runningModels= MODELS.filter(m => m.status === 'running').length;

  return (
    <motion.div initial="hidden" animate="visible" variants={c}
      className="space-y-6 pb-12 font-sans text-[#111827]">

      {/* Breadcrumb */}
      <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest select-none">
        Developer &bull; <span className="text-[#FF8A00]">Overview</span>
      </div>

      {/* Header */}
      <motion.div variants={v} className="flex items-center justify-between border-b border-gray-200 pb-5 gap-4 flex-wrap">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-orange-50 border border-orange-100 flex items-center justify-center shadow-sm">
            <Zap className="w-5 h-5 text-[#FF8A00]" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-gray-900 tracking-tight">Edge AI Operations Center</h1>
            <p className="text-sm text-gray-400">Real-time infrastructure telemetry &amp; fleet management</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={manualSync}
            className="flex items-center gap-2 text-[10px] font-mono font-bold bg-white border border-gray-200 px-3 py-2 rounded-xl text-gray-400 shadow-sm hover:border-gray-300 transition cursor-pointer">
            <RefreshCw className={`w-3.5 h-3.5 text-[#FF8A00] ${syncing ? 'animate-spin' : ''}`} />
            SYNC · LAST {sec}s AGO
          </button>
          <div className="flex items-center gap-1.5 px-3 py-2 bg-emerald-50 text-emerald-700 text-xs font-semibold rounded-xl border border-emerald-100">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />GARUDA-EDGE-001 ONLINE
          </div>
        </div>
      </motion.div>

      {/* KPI Strip */}
      <motion.div variants={c} className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        <KpiCard icon={Server}     label="Active Edge Nodes"    value={onlineCount}  unit={`/ ${nodes.length}`}   sub="+1 wk"  subUp={true}  color="text-[#FF8A00]"  bg="bg-orange-50"  series={cpuSeries}  onClick={() => navigate('/dashboard/edge-admin/nodes')} />
        <KpiCard icon={Activity}   label="AI Throughput"        value="142.8K"        unit="inf/hr"               sub="+12.4%" subUp={true}  color="text-blue-600"   bg="bg-blue-50"    series={netSeries}  onClick={() => navigate('/dashboard/edge-admin/runtime')} />
        <KpiCard icon={Cpu}        label="Avg GPU Util"         value={Math.round(avgGpu)} unit="%"               color="text-purple-600" bg="bg-purple-50" series={gpuSeries} onClick={() => navigate('/dashboard/edge-admin/runtime')} />
        <KpiCard icon={Rocket}     label="Model Deployments"    value={runningModels} unit="running"              sub="Healthy" subUp={true} color="text-emerald-600" bg="bg-emerald-50" series={ramSeries} onClick={() => navigate('/dashboard/edge-admin/deployments')} />
        <KpiCard icon={Radio}      label="Stream Load"          value="78"            unit="%"                    color="text-[#FF8A00]"  bg="bg-orange-50"  series={netSeries}  onClick={() => navigate('/dashboard/edge-admin/streams')} />
        <KpiCard icon={ShieldCheck} label="System Health"       value="94"            unit="/ 100"               sub="Nominal" subUp={true} color="text-emerald-600" bg="bg-emerald-50" series={ramSeries} onClick={() => navigate('/dashboard/edge-admin/diagnostics')} />
      </motion.div>

      {/* Node Fleet + Events */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Node Fleet */}
        <motion.div variants={v} className="lg:col-span-2 bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-bold text-gray-900">Edge Node Fleet</h2>
            <div className="flex items-center gap-2 text-xs">
              <span className="flex items-center gap-1 text-emerald-600 font-semibold">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />{onlineCount} online
              </span>
              {warningCount > 0 && (
                <span className="flex items-center gap-1 text-amber-600 font-semibold">
                  <AlertTriangle className="w-3 h-3" />{warningCount} warning
                </span>
              )}
              <button onClick={() => navigate('/dashboard/edge-admin/nodes')}
                className="ml-2 flex items-center gap-1 text-[#FF8A00] font-semibold hover:underline cursor-pointer text-[11px]">
                Manage <ArrowRight className="w-3 h-3" />
              </button>
            </div>
          </div>
          {nodes.map(n => <NodeRow key={n.id} node={n} />)}
        </motion.div>

        {/* Recent Events */}
        <motion.div variants={v} className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-bold text-gray-900">Recent Events</h2>
            <button onClick={() => navigate('/dashboard/edge-admin/timeline')}
              className="text-[11px] text-[#FF8A00] font-semibold hover:underline cursor-pointer flex items-center gap-1">
              View all <ArrowRight className="w-3 h-3" />
            </button>
          </div>
          <div className="space-y-3">
            {EVENTS.map(ev => (
              <div key={ev.id} className="flex gap-2.5 items-start">
                <SevBadge sev={ev.sev} />
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-gray-800 font-semibold leading-snug truncate">{ev.msg}</p>
                  <p className="text-[10px] text-gray-400 mt-0.5">{ev.src} · {ev.time}</p>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Live Telemetry Row */}
      <motion.div variants={v} className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-sm font-bold text-gray-900">Live Telemetry — 2s tick</h2>
          <button onClick={() => navigate('/dashboard/edge-admin/runtime')}
            className="text-[11px] text-[#FF8A00] font-semibold hover:underline cursor-pointer flex items-center gap-1">
            Full Runtime View <ArrowRight className="w-3 h-3" />
          </button>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { label: 'CPU', series: cpuSeries, color: '#2563EB', last: cpuSeries[cpuSeries.length-1]?.v },
            { label: 'GPU', series: gpuSeries, color: '#FF8A00', last: gpuSeries[gpuSeries.length-1]?.v },
            { label: 'RAM', series: ramSeries, color: '#7C3AED', last: ramSeries[ramSeries.length-1]?.v },
            { label: 'Net In', series: netSeries, color: '#059669', last: netSeries[netSeries.length-1]?.v },
          ].map(({ label, series, color, last }) => (
            <div key={label}>
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">{label}</span>
                <span className="text-xs font-black text-gray-800">{Math.round(last ?? 0)}%</span>
              </div>
              <Sparkline data={series} color={color} />
            </div>
          ))}
        </div>
      </motion.div>

      {/* Model Health Strip */}
      <motion.div variants={v} className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-bold text-gray-900">AI Model Fleet</h2>
          <button onClick={() => navigate('/dashboard/edge-admin/deployments')}
            className="text-[11px] text-[#FF8A00] font-semibold hover:underline cursor-pointer flex items-center gap-1">
            Manage Deployments <ArrowRight className="w-3 h-3" />
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {MODELS.map(m => {
            const st = { running: 'bg-emerald-50 text-emerald-700 border-emerald-200', deploying: 'bg-amber-50 text-amber-700 border-amber-200', stopped: 'bg-red-50 text-red-600 border-red-200' };
            const hc = { Healthy: 'text-emerald-600', Warning: 'text-amber-600', Deploying: 'text-amber-600' };
            return (
              <div key={m.id} className="p-4 border border-gray-100 rounded-xl bg-gray-50 hover:border-[#FF8A00]/40 transition-colors">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-bold text-gray-900">{m.name}</span>
                  <span className={`text-[9px] font-black px-1.5 py-0.5 rounded border ${st[m.status] || st.stopped}`}>
                    {m.status.toUpperCase()}
                  </span>
                </div>
                <div className="space-y-0.5 text-[10px] font-mono text-gray-500">
                  <p>FPS <b className="text-gray-700">{m.fps || '—'}</b> · Lat <b className="text-gray-700">{m.lat || '—'}ms</b></p>
                  <p>Node: <b className="text-gray-700">{m.node}</b></p>
                  <p>Runtime: <b className="text-gray-700">{m.runtime}</b></p>
                  <p className={`font-bold ${hc[m.health]}`}>● {m.health}</p>
                </div>
              </div>
            );
          })}
        </div>
      </motion.div>
    </motion.div>
  );
};

export default DevOverview;
