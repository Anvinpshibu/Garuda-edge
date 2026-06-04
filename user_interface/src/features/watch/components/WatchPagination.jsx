export default function WatchPagination({ pagination, onPageChange, onLimitChange }) {
  if (!pagination) return null;

  const { page, limit, total, total_pages: totalPages } = pagination;

  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pt-4 border-t border-[var(--shell-border)]">
      <p className="text-xs text-[var(--shell-text-muted)]">
        Page {page} of {totalPages || 1} · {total} total
      </p>
      <div className="flex items-center gap-2">
        <label className="text-xs text-[var(--shell-text-muted)]">
          Limit
          <select
            value={limit}
            onChange={(e) => onLimitChange?.(Number(e.target.value))}
            className="ml-2 px-2 py-1 rounded-lg border border-[var(--shell-border)] bg-[var(--shell-surface)] text-xs"
          >
            {[10, 20, 50, 100].map((value) => (
              <option key={value} value={value}>{value}</option>
            ))}
          </select>
        </label>
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => onPageChange?.(page - 1)}
          className="px-3 py-1.5 text-xs font-semibold rounded-lg border disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
        >
          Previous
        </button>
        <button
          type="button"
          disabled={page >= (totalPages || 1)}
          onClick={() => onPageChange?.(page + 1)}
          className="px-3 py-1.5 text-xs font-semibold rounded-lg border disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
        >
          Next
        </button>
      </div>
    </div>
  );
}
