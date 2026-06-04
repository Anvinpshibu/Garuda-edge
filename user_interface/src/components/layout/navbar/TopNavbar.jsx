import { Menu, Search } from 'lucide-react';
import useLayoutStore from '@/store/useLayoutStore';
import GlobalSearch from './GlobalSearch';
import NotificationDropdown from './NotificationDropdown';
import ThemeToggle from './ThemeToggle';
import UserMenu from './UserMenu';
import WebSocketIndicator from '../status/WebSocketIndicator';
import RealtimeStatusBar from '../status/RealtimeStatusBar';

export default function TopNavbar() {
  const toggleMobileSidebar = useLayoutStore((s) => s.toggleMobileSidebar);
  const setGlobalSearchOpen = useLayoutStore((s) => s.setGlobalSearchOpen);

  return (
    <header className="h-16 shrink-0 border-b border-[var(--shell-border)] bg-[var(--shell-surface)] sticky top-0 z-40">
      <div className="h-full px-4 lg:px-6 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 flex-1 min-w-0">
          <button
            type="button"
            onClick={toggleMobileSidebar}
            className="lg:hidden p-2 rounded-lg text-[var(--shell-text-muted)] hover:bg-[var(--shell-surface-muted)] cursor-pointer"
            aria-label="Open navigation"
          >
            <Menu className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={() => setGlobalSearchOpen(true)}
            className="md:hidden p-2 rounded-lg text-[var(--shell-text-muted)] hover:bg-[var(--shell-surface-muted)] cursor-pointer"
            aria-label="Search"
          >
            <Search className="w-5 h-5" />
          </button>

          <GlobalSearch />
        </div>

        <div className="flex items-center gap-1 sm:gap-2 shrink-0">
          <div className="hidden xl:flex">
            <RealtimeStatusBar />
          </div>
          <WebSocketIndicator />
          <NotificationDropdown />
          <ThemeToggle />
          <UserMenu />
        </div>
      </div>
    </header>
  );
}
