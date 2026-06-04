import { LayoutGrid, PanelRight, PanelRightClose, RefreshCw, Focus } from 'lucide-react';
import useMonitoringStore from '@/store/useMonitoringStore';
import GridLayoutSwitcher from './GridLayoutSwitcher';
import MonitoringFilters from './MonitoringFilters';

export default function MonitoringToolbar({
  streamStats,
  onRefresh,
  onToggleFocus,
  focusActive,
  refreshing,
}) {
  return (
    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl">
      <div className="flex items-center gap-3 flex-wrap">
        <div className="flex items-center gap-1.5 text-xs font-bold text-slate-400 uppercase tracking-wider">
          <LayoutGrid className="w-4 h-4 text-[#FF8A00]" />
          SOC Monitor
        </div>
        <StreamStatPills stats={streamStats} />
      </div>

      <div className="flex items-center gap-2 flex-wrap">
        <MonitoringFilters />
        <GridLayoutSwitcher />
        <ToolbarBtn icon={Focus} active={focusActive} onClick={onToggleFocus} title="Focus mode" />
        <ToolbarBtn icon={RefreshCw} onClick={onRefresh} spinning={refreshing} title="Refresh" />
        <SidebarToggle />
      </div>
    </div>
  );
}

function StreamStatPills({ stats = {} }) {
  const items = [
    { label: 'Live', value: stats.live || 0, color: 'text-emerald-400' },
    { label: 'Offline', value: stats.offline || 0, color: 'text-slate-400' },
    { label: 'Error', value: stats.error || 0, color: 'text-red-400' },
    { label: 'Total', value: stats.total || 0, color: 'text-slate-300' },
  ];

  return (
    <div className="flex items-center gap-2">
      {items.map((item) => (
        <span key={item.label} className="text-[10px] font-mono">
          <span className="text-slate-500">{item.label}:</span>{' '}
          <span className={`font-bold ${item.color}`}>{item.value}</span>
        </span>
      ))}
    </div>
  );
}

function ToolbarBtn({ icon: Icon, onClick, active, spinning, title }) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={title}
      className={`p-2 rounded-lg border cursor-pointer transition-colors ${
        active ? 'bg-[#FF8A00]/20 border-[#FF8A00]/40 text-[#FF8A00]' : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-white'
      }`}
    >
      <Icon className={`w-4 h-4 ${spinning ? 'animate-spin' : ''}`} />
    </button>
  );
}

function SidebarToggle() {
  const sidebarOpen = useMonitoringStore((s) => s.sidebarOpen);
  const setSidebarOpen = useMonitoringStore((s) => s.setSidebarOpen);
  const Icon = sidebarOpen ? PanelRightClose : PanelRight;

  return (
    <ToolbarBtn icon={Icon} onClick={() => setSidebarOpen(!sidebarOpen)} title="Toggle alerts panel" />
  );
}
