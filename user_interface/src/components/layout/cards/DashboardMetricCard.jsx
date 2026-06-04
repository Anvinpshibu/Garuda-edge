export default function DashboardMetricCard({
  icon: Icon,
  label,
  value,
  unit,
  trend,
  trendUp,
  tone = 'orange',
  onClick,
}) {
  const tones = {
    orange: 'bg-orange-50 text-[#FF8A00] border-orange-100',
    blue: 'bg-blue-50 text-blue-600 border-blue-100',
    green: 'bg-emerald-50 text-emerald-600 border-emerald-100',
    purple: 'bg-purple-50 text-purple-600 border-purple-100',
  };

  const Wrapper = onClick ? 'button' : 'div';

  return (
    <Wrapper
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={[
        'text-left w-full bg-[var(--shell-surface)] border border-[var(--shell-border)] rounded-2xl p-5 shadow-sm transition-all',
        onClick ? 'hover:shadow-md hover:-translate-y-0.5 cursor-pointer' : '',
      ].join(' ')}
    >
      <div className="flex items-start justify-between gap-3">
        <div
          className={[
            'w-10 h-10 rounded-xl border flex items-center justify-center',
            tones[tone] || tones.orange,
          ].join(' ')}
        >
          {Icon && <Icon className="w-5 h-5" />}
        </div>
        {trend && (
          <span
            className={[
              'text-xs font-bold',
              trendUp ? 'text-emerald-600' : 'text-red-500',
            ].join(' ')}
          >
            {trend}
          </span>
        )}
      </div>
      <p className="text-xs font-bold uppercase tracking-wider text-[var(--shell-text-muted)] mt-4">
        {label}
      </p>
      <p className="text-3xl font-black text-[var(--shell-text)] mt-1">
        {value}
        {unit && (
          <span className="text-sm font-semibold text-[var(--shell-text-muted)] ml-1">{unit}</span>
        )}
      </p>
    </Wrapper>
  );
}
