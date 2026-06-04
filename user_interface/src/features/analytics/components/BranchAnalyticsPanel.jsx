export default function BranchAnalyticsPanel({ branch }) {
  if (!branch) return null;

  return (
    <div className="p-4 rounded-xl border border-[var(--shell-border)] bg-[var(--shell-surface)]">
      <p className="text-xs font-bold uppercase tracking-wider text-[var(--shell-text-muted)] mb-3">Branch Overview</p>
      <dl className="space-y-2 text-sm">
        <Row label="Branch ID" value={branch.branch_id} mono />
        <Row label="Organization" value={branch.organization_id} mono />
        <Row label="Cameras Online" value={`${branch.cameras_online}/${branch.cameras_total}`} />
        <Row label="Active Detections" value={branch.kpis?.detections?.active} />
        <Row label="Active Alerts" value={branch.kpis?.alerts?.active} />
        <Row label="Occupancy" value={`${branch.kpis?.occupancy?.current_pct ?? 0}%`} />
      </dl>
    </div>
  );
}

export function EdgeAnalyticsOverview({ edge, scope }) {
  const data = edge || scope;
  if (!data) return null;

  return (
    <div className="p-4 rounded-xl border border-[var(--shell-border)] bg-[var(--shell-surface)]">
      <p className="text-xs font-bold uppercase tracking-wider text-[var(--shell-text-muted)] mb-3">Edge Node</p>
      <dl className="space-y-2 text-sm">
        <Row label="Edge Node" value={data.edge_node_id || data.edgeNodeId} mono />
        <Row label="Branch" value={data.branch_id || data.branchId} mono />
        <Row label="Engine" value={data.engine?.engine_enabled !== false ? 'Running' : 'Disabled'} />
        <Row label="Analytics Types" value={(data.engine?.enabled_types || []).length} />
      </dl>
    </div>
  );
}

function Row({ label, value, mono }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <dt className="text-[var(--shell-text-muted)] text-xs">{label}</dt>
      <dd className={`font-semibold ${mono ? 'font-mono text-xs' : ''}`}>{value ?? '—'}</dd>
    </div>
  );
}
