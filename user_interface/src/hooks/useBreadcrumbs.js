import { useMemo } from 'react';
import { useLocation } from 'react-router-dom';
import usePermission from './usePermission';
import {
  getBreadcrumbsForPath,
  getFlatNavigationItems,
  getPageTitleForPath,
} from '../rbac/navigation';

export default function useBreadcrumbs() {
  const { pathname } = useLocation();
  const { role, hasPermission } = usePermission();

  const breadcrumbs = useMemo(
    () => (role ? getBreadcrumbsForPath(pathname, role, hasPermission) : []),
    [pathname, role, hasPermission]
  );

  const pageTitle = useMemo(
    () => (role ? getPageTitleForPath(pathname, role, hasPermission) : 'Dashboard'),
    [pathname, role, hasPermission]
  );

  return { breadcrumbs, pageTitle, pathname };
}

export function useGlobalSearchItems() {
  const { role, hasPermission } = usePermission();

  return useMemo(
    () => (role ? getFlatNavigationItems(role, hasPermission) : []),
    [role, hasPermission]
  );
}
