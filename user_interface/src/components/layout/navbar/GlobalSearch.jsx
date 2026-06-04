import { Search, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import useLayoutStore from '@/store/useLayoutStore';
import { useGlobalSearchItems } from '@/hooks/useBreadcrumbs';

export default function GlobalSearch() {
  const [query, setQuery] = useState('');
  const [focused, setFocused] = useState(false);
  const globalSearchOpen = useLayoutStore((s) => s.globalSearchOpen);
  const setGlobalSearchOpen = useLayoutStore((s) => s.setGlobalSearchOpen);
  const navigate = useNavigate();
  const items = useGlobalSearchItems();

  const results = useMemo(() => {
    if (!query.trim()) return [];
    const q = query.toLowerCase();
    return items.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.sectionLabel?.toLowerCase().includes(q)
    );
  }, [query, items]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setGlobalSearchOpen(true);
      }
      if (e.key === 'Escape') {
        setGlobalSearchOpen(false);
        setQuery('');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [setGlobalSearchOpen]);

  const showDropdown = focused && query.trim().length > 0;

  return (
    <>
      <div className="relative hidden md:block w-full max-w-md">
        <Search className="w-4 h-4 text-[var(--shell-text-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setTimeout(() => setFocused(false), 150)}
          placeholder="Search modules… (Ctrl+K)"
          className="w-full h-9 bg-[var(--shell-surface-muted)] border border-[var(--shell-border)] rounded-lg pl-9 pr-16 text-sm text-[var(--shell-text)] placeholder-[var(--shell-text-muted)] focus:outline-none focus:border-[#FF8A00]/50 focus:ring-2 focus:ring-[#FF8A00]/10 transition-all"
        />
        <kbd className="absolute right-2 top-1/2 -translate-y-1/2 hidden lg:inline-flex items-center gap-0.5 px-1.5 py-0.5 text-[10px] font-mono text-[var(--shell-text-muted)] bg-[var(--shell-surface)] border border-[var(--shell-border)] rounded">
          ⌘K
        </kbd>

        {showDropdown && (
          <div className="absolute top-full left-0 right-0 mt-2 bg-[var(--shell-surface)] border border-[var(--shell-border)] rounded-xl shadow-xl overflow-hidden z-50">
            {results.length === 0 ? (
              <p className="px-4 py-3 text-sm text-[var(--shell-text-muted)]">No modules found</p>
            ) : (
              results.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onMouseDown={() => {
                      navigate(item.path);
                      setQuery('');
                      setFocused(false);
                    }}
                    className="w-full flex items-center gap-3 px-4 py-2.5 text-left hover:bg-[var(--shell-surface-muted)] transition-colors cursor-pointer"
                  >
                    <Icon className="w-4 h-4 text-[#FF8A00]" />
                    <div>
                      <p className="text-sm font-medium text-[var(--shell-text)]">{item.label}</p>
                      <p className="text-xs text-[var(--shell-text-muted)]">{item.sectionLabel}</p>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        )}
      </div>

      {globalSearchOpen && (
        <div className="fixed inset-0 z-[100] bg-black/40 backdrop-blur-sm md:hidden flex items-start justify-center pt-20 px-4">
          <div className="w-full max-w-lg bg-[var(--shell-surface)] rounded-2xl border border-[var(--shell-border)] shadow-2xl overflow-hidden">
            <div className="flex items-center gap-2 px-4 py-3 border-b border-[var(--shell-border)]">
              <Search className="w-4 h-4 text-[var(--shell-text-muted)]" />
              <input
                autoFocus
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search modules…"
                className="flex-1 bg-transparent text-sm focus:outline-none text-[var(--shell-text)]"
              />
              <button
                type="button"
                onClick={() => {
                  setGlobalSearchOpen(false);
                  setQuery('');
                }}
                className="p-1 rounded-lg hover:bg-[var(--shell-surface-muted)] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="max-h-64 overflow-y-auto">
              {(query ? results : items).slice(0, 8).map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      navigate(item.path);
                      setGlobalSearchOpen(false);
                      setQuery('');
                    }}
                    className="w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-[var(--shell-surface-muted)] cursor-pointer"
                  >
                    <Icon className="w-4 h-4 text-[#FF8A00]" />
                    <div>
                      <p className="text-sm font-medium">{item.label}</p>
                      <p className="text-xs text-[var(--shell-text-muted)]">{item.sectionLabel}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
