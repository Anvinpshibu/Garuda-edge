import { Outlet } from 'react-router-dom';
import ErrorBoundary from '@/components/ErrorBoundary';
import { Sheet, SheetContent } from '@/components/ui/sheet';
import useLayoutStore from '@/store/useLayoutStore';
import AppSidebar from './sidebar/AppSidebar';
import TopNavbar from './navbar/TopNavbar';
import AppBreadcrumbs from './breadcrumbs/AppBreadcrumbs';
import PageContainer from './page/PageContainer';

export default function AppShell() {
  const mobileSidebarOpen = useLayoutStore((s) => s.mobileSidebarOpen);
  const setMobileSidebarOpen = useLayoutStore((s) => s.setMobileSidebarOpen);

  return (
    <div className="min-h-screen bg-[var(--shell-bg)] text-[var(--shell-text)] flex">
      {/* Desktop sidebar */}
      <div className="hidden lg:flex shrink-0 h-screen sticky top-0">
        <AppSidebar />
      </div>

      {/* Mobile sidebar drawer */}
      <Sheet open={mobileSidebarOpen} onOpenChange={setMobileSidebarOpen}>
        <SheetContent side="left" showCloseButton={false} className="p-0 w-72 bg-[var(--shell-sidebar-bg)] border-[var(--shell-sidebar-border)]">
          <AppSidebar className="w-full border-0" />
        </SheetContent>
      </Sheet>

      {/* Main column */}
      <div className="flex-1 flex flex-col min-w-0 min-h-screen">
        <TopNavbar />
        <AppBreadcrumbs />

        <main className="flex-1 overflow-y-auto custom-scrollbar">
          <div className="p-4 lg:p-6">
            <PageContainer>
              <ErrorBoundary title="Something went wrong." description="Module failed to load.">
                <Outlet />
              </ErrorBoundary>
            </PageContainer>
          </div>
        </main>
      </div>
    </div>
  );
}
