import { formatTriggeredAt } from '@/features/alerts/constants';

const ACTION_LABELS = {
  acknowledged: 'Acknowledged',
  resolved: 'Resolved',
  false_positive: 'False positive',
  assigned: 'Assigned',
  note_added: 'Note added',
  created: 'Created',
};

export default function AlertTimeline({ events, loading }) {
  if (loading) {
    return <p className="text-xs text-[var(--shell-text-muted)] py-4">Loading timeline…</p>;
  }

  if (!events?.length) {
    return (
      <p className="text-xs text-[var(--shell-text-muted)] py-4 italic">
        No workflow actions yet — acknowledge or assign to begin investigation.
      </p>
    );
  }

  return (
    <ol className="relative border-l border-[var(--shell-border)] ml-2 space-y-4 py-1">
      {events.map((event) => (
        <li key={event.id} className="ml-4">
          <span className="absolute -left-1.5 mt-1.5 w-3 h-3 rounded-full bg-[#FF8A00] border-2 border-[var(--shell-surface)]" />
          <div className="text-xs">
            <p className="font-semibold text-[var(--shell-text)]">
              {ACTION_LABELS[event.action] || event.action}
              {event.actor_name ? (
                <span className="font-normal text-[var(--shell-text-muted)]"> · {event.actor_name}</span>
              ) : null}
            </p>
            {event.message ? (
              <p className="text-[var(--shell-text-muted)] mt-0.5">{event.message}</p>
            ) : null}
            <p className="text-[10px] text-[var(--shell-text-muted)] mt-1 font-mono">
              {formatTriggeredAt(event.at) || event.at}
            </p>
          </div>
        </li>
      ))}
    </ol>
  );
}
