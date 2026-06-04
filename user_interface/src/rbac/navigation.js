import {
  Activity,
  AlertTriangle,
  BarChart3,
  Camera,
  Cpu,
  Eye,
  Film,
  HeartPulse,
  LineChart,
  Rocket,
  ScrollText,
  Shield,
  SlidersHorizontal,
  Stethoscope,
  User,
  Zap,
} from 'lucide-react';

import { PERMISSIONS } from './permissions';
import { ROLES } from './roles';

/**
 * Centralized navigation config — filtered at runtime by role + permission.
 */
export const NAV_SECTIONS = [
  {
    id: 'security-operations',
    label: 'Security Operations',
    icon: Shield,
    roles: [ROLES.SECURITY],
    items: [
      {
        id: 'security-dashboard',
        label: 'Dashboard',
        path: '/dashboard/security',
        icon: Activity,
        permission: PERMISSIONS.DASHBOARD_VIEW,
        end: true,
        breadcrumb: ['Security', 'Dashboard'],
      },
      {
        id: 'security-monitoring',
        label: 'Live Monitoring',
        path: '/dashboard/security/monitoring',
        icon: Camera,
        permission: PERMISSIONS.MONITORING_VIEW,
        breadcrumb: ['Security', 'Live Monitoring'],
      },
      {
        id: 'security-alerts',
        label: 'Alerts',
        path: '/dashboard/security/alerts',
        icon: AlertTriangle,
        permission: PERMISSIONS.ALERT_VIEW,
        breadcrumb: ['Security', 'Alerts'],
      },
      {
        id: 'security-detections',
        label: 'Detections',
        path: '/dashboard/security/detections',
        icon: Eye,
        permission: PERMISSIONS.DETECTION_VIEW,
        breadcrumb: ['Security', 'Detections'],
      },
      {
        id: 'security-analytics',
        label: 'Analytics',
        path: '/dashboard/security/analytics',
        icon: LineChart,
        permission: PERMISSIONS.ANALYTICS_VIEW,
        breadcrumb: ['Security', 'Analytics'],
      },
      {
        id: 'security-playback',
        label: 'Playback',
        path: '/dashboard/security/playback',
        icon: Film,
        permission: PERMISSIONS.PLAYBACK_VIEW,
        breadcrumb: ['Security', 'Playback'],
      },
      {
        id: 'security-health',
        label: 'Edge Health',
        path: '/dashboard/security/health',
        icon: HeartPulse,
        permission: PERMISSIONS.EDGE_HEALTH_VIEW,
        breadcrumb: ['Security', 'Edge Health'],
      },
      {
        id: 'security-profile',
        label: 'Profile',
        path: '/dashboard/security/profile',
        icon: User,
        permission: PERMISSIONS.PROFILE_VIEW,
        breadcrumb: ['Security', 'Profile'],
      },
    ],
  },
  {
    id: 'edge-administration',
    label: 'Edge Administration',
    icon: Zap,
    roles: [ROLES.EDGE_ADMIN],
    items: [
      {
        id: 'edge-admin-dashboard',
        label: 'Dashboard',
        path: '/dashboard/edge-admin',
        icon: BarChart3,
        permission: PERMISSIONS.DASHBOARD_VIEW,
        end: true,
        breadcrumb: ['Edge Admin', 'Dashboard'],
      },
      {
        id: 'edge-admin-cameras',
        label: 'Cameras',
        path: '/dashboard/edge-admin/cameras',
        icon: Camera,
        permission: PERMISSIONS.CAMERA_VIEW,
        breadcrumb: ['Edge Admin', 'Cameras'],
      },
      {
        id: 'edge-admin-runtime',
        label: 'Runtime Manager',
        path: '/dashboard/edge-admin/runtime',
        icon: Cpu,
        permission: PERMISSIONS.RUNTIME_VIEW,
        breadcrumb: ['Edge Admin', 'Runtime Manager'],
      },
      {
        id: 'edge-admin-deployments',
        label: 'Deployments',
        path: '/dashboard/edge-admin/deployments',
        icon: Rocket,
        permission: PERMISSIONS.DEPLOYMENT_MANAGE,
        breadcrumb: ['Edge Admin', 'Deployments'],
      },
      {
        id: 'edge-admin-diagnostics',
        label: 'Diagnostics',
        path: '/dashboard/edge-admin/diagnostics',
        icon: Stethoscope,
        permission: PERMISSIONS.DIAGNOSTICS_VIEW,
        breadcrumb: ['Edge Admin', 'Diagnostics'],
      },
      {
        id: 'edge-admin-analytics',
        label: 'Analytics',
        path: '/dashboard/edge-admin/analytics',
        icon: LineChart,
        permission: PERMISSIONS.ANALYTICS_VIEW,
        breadcrumb: ['Edge Admin', 'Analytics'],
      },
      {
        id: 'edge-admin-logs',
        label: 'Logs',
        path: '/dashboard/edge-admin/logs',
        icon: ScrollText,
        permission: PERMISSIONS.LOG_VIEW,
        breadcrumb: ['Edge Admin', 'Logs'],
      },
      {
        id: 'edge-admin-edge-health',
        label: 'Edge Health',
        path: '/dashboard/edge-admin/edge-health',
        icon: HeartPulse,
        permission: PERMISSIONS.EDGE_HEALTH_VIEW,
        breadcrumb: ['Edge Admin', 'Edge Health'],
      },
      {
        id: 'edge-admin-settings',
        label: 'Settings',
        path: '/dashboard/edge-admin/settings',
        icon: SlidersHorizontal,
        permission: PERMISSIONS.SETTINGS_MANAGE,
        breadcrumb: ['Edge Admin', 'Settings'],
      },
      {
        id: 'edge-admin-profile',
        label: 'Profile',
        path: '/dashboard/edge-admin/profile',
        icon: User,
        permission: PERMISSIONS.PROFILE_VIEW,
        breadcrumb: ['Edge Admin', 'Profile'],
      },
    ],
  },
];

export const ROUTE_PERMISSIONS = NAV_SECTIONS.flatMap((section) =>
  section.items.map((item) => ({
    path: item.path,
    permission: item.permission,
    roles: section.roles,
    label: item.label,
    breadcrumb: item.breadcrumb,
  }))
);

function roleMatchesSection(role, sectionRoles = []) {
  if (!role || !sectionRoles.length) return false;
  return sectionRoles.includes(role);
}

export function getNavigationForRole(role, hasPermission) {
  return NAV_SECTIONS
    .filter((section) => roleMatchesSection(role, section.roles))
    .map((section) => ({
      ...section,
      items: section.items.filter((item) => hasPermission(item.permission)),
    }))
    .filter((section) => section.items.length > 0);
}

export function getFlatNavigationItems(role, hasPermission) {
  return getNavigationForRole(role, hasPermission).flatMap((section) =>
    section.items.map((item) => ({
      ...item,
      sectionLabel: section.label,
    }))
  );
}

export function getPermissionForPath(pathname) {
  const normalized = pathname.replace(/\/$/, '') || '/dashboard/security';
  const match = ROUTE_PERMISSIONS.find((route) => {
    if (route.path === normalized) return true;
    if (!route.path.endsWith('/') && normalized.startsWith(`${route.path}/`)) return true;
    return false;
  });
  return match?.permission ?? null;
}

export function getBreadcrumbsForPath(pathname, role, hasPermission) {
  const normalized = pathname.replace(/\/$/, '') || '/dashboard/security';
  const items = getFlatNavigationItems(role, hasPermission);
  const match = items.find((item) => item.path === normalized);

  if (match?.breadcrumb) {
    return match.breadcrumb.map((label, index) => ({
      label,
      path: index === match.breadcrumb.length - 1 ? null : match.path,
    }));
  }

  const segments = normalized.split('/').filter(Boolean);
  return segments.slice(1).map((seg, index, arr) => ({
    label: seg.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
    path: index === arr.length - 1 ? null : `/${segments.slice(0, index + 2).join('/')}`,
  }));
}

export function getPageTitleForPath(pathname, role, hasPermission) {
  const normalized = pathname.replace(/\/$/, '');
  const items = getFlatNavigationItems(role, hasPermission);
  const match = items.find((item) => item.path === normalized);
  return match?.label || 'Dashboard';
}
