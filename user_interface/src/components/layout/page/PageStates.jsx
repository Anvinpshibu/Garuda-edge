import { Loader2 } from 'lucide-react';

export function PageLoadingState({ message = 'Loading dashboard…' }) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[320px] gap-3">
      <Loader2 className="w-8 h-8 text-[#FF8A00] animate-spin" />
      <p className="text-sm text-[var(--shell-text-muted)] font-medium">{message}</p>
    </div>
  );
}

export function PageEmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[320px] text-center px-6">
      {Icon && (
        <div className="w-14 h-14 rounded-2xl bg-[var(--shell-surface-muted)] border border-[var(--shell-border)] flex items-center justify-center mb-4">
          <Icon className="w-7 h-7 text-[var(--shell-text-muted)]" />
        </div>
      )}
      <h3 className="text-lg font-bold text-[var(--shell-text)]">{title}</h3>
      {description && (
        <p className="text-sm text-[var(--shell-text-muted)] mt-2 max-w-md">{description}</p>
      )}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function PageErrorState({ title = 'Something went wrong', description, onRetry }) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[320px] text-center px-6">
      <div className="w-14 h-14 rounded-2xl bg-red-50 border border-red-100 flex items-center justify-center mb-4">
        <span className="text-2xl">!</span>
      </div>
      <h3 className="text-lg font-bold text-[var(--shell-text)]">{title}</h3>
      {description && (
        <p className="text-sm text-[var(--shell-text-muted)] mt-2 max-w-md">{description}</p>
      )}
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-5 px-4 py-2 text-sm font-semibold rounded-lg bg-[#FF8A00] text-white hover:bg-[#FFA733] transition-colors cursor-pointer"
        >
          Try again
        </button>
      )}
    </div>
  );
}
