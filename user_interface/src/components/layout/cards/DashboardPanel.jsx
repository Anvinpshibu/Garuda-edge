export default function DashboardPanel({
  title,
  description,
  actions,
  children,
  className = '',
  noPadding = false,
}) {
  return (
    <section
      className={[
        'bg-[var(--shell-surface)] border border-[var(--shell-border)] rounded-2xl shadow-sm overflow-hidden',
        className,
      ].join(' ')}
    >
      {(title || actions) && (
        <div className="flex items-start justify-between gap-3 px-5 py-4 border-b border-[var(--shell-border)]">
          <div>
            {title && (
              <h3 className="text-sm font-bold text-[var(--shell-text)]">{title}</h3>
            )}
            {description && (
              <p className="text-xs text-[var(--shell-text-muted)] mt-0.5">{description}</p>
            )}
          </div>
          {actions && <div className="shrink-0">{actions}</div>}
        </div>
      )}
      <div className={noPadding ? '' : 'p-5'}>{children}</div>
    </section>
  );
}
