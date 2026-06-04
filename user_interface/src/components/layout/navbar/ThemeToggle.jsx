import { Moon, Sun, Monitor } from 'lucide-react';
import useLayoutStore from '@/store/useLayoutStore';

const THEMES = [
  { id: 'light', icon: Sun, label: 'Light' },
  { id: 'dark', icon: Moon, label: 'Dark' },
];

export default function ThemeToggle() {
  const theme = useLayoutStore((s) => s.theme);
  const setTheme = useLayoutStore((s) => s.setTheme);

  const cycleTheme = () => {
    setTheme(theme === 'light' ? 'dark' : 'light');
  };

  const ActiveIcon = theme === 'dark' ? Moon : Sun;

  return (
    <button
      type="button"
      onClick={cycleTheme}
      className="p-2 rounded-lg text-[var(--shell-text-muted)] hover:text-[var(--shell-text)] hover:bg-[var(--shell-surface-muted)] transition-colors cursor-pointer"
      title={`Theme: ${theme}`}
      aria-label="Toggle theme"
    >
      <ActiveIcon className="w-4 h-4" />
    </button>
  );
}

export function ThemeLabel() {
  const theme = useLayoutStore((s) => s.theme);
  return (
    <span className="inline-flex items-center gap-1 text-[10px] font-mono text-[var(--shell-text-muted)]">
      <Monitor className="w-3 h-3" />
      {theme}
    </span>
  );
}
