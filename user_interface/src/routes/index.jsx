/**
 * GARUDA EDGE — canonical security module routes (sidebar + router).
 * Nested under /dashboard with ProtectedRoute + DashboardLayout.
 */
import SecurityDashboard from '@/pages/dashboard/SecurityDashboard';
import CameraMonitoringPage from '@/pages/cameras/CameraMonitoringPage';
import Alerts from '@/pages/Alerts';
import Detections from '@/pages/Detections';
import Analytics from '@/pages/Analytics';
import Playback from '@/pages/Playback';
import EdgeHealth from '@/pages/EdgeHealth';
import ProfilePage from '@/pages/profile/ProfilePage';

export const SECURITY_PAGES = {
  dashboard: SecurityDashboard,
  liveMonitoring: CameraMonitoringPage,
  alerts: Alerts,
  detections: Detections,
  analytics: Analytics,
  playback: Playback,
  edgeHealth: EdgeHealth,
  profile: ProfilePage,
};

/** Security operator paths (used in App.jsx) */
export const SECURITY_ROUTES = {
  dashboard: 'security',
  liveMonitoring: 'security/monitoring',
  alerts: 'security/alerts',
  detections: 'security/detections',
  analytics: 'security/analytics',
  playback: 'security/playback',
  edgeHealth: 'security/health',
  profile: 'security/profile',
};

/** Short aliases → nested paths (demo / bookmark friendly) */
export const SECURITY_ROUTE_ALIASES = [
  { from: '/live-monitoring', to: '/dashboard/security/monitoring' },
  { from: '/alerts', to: '/dashboard/security/alerts' },
  { from: '/detections', to: '/dashboard/security/detections' },
  { from: '/analytics', to: '/dashboard/security/analytics' },
  { from: '/playback', to: '/dashboard/security/playback' },
  { from: '/edge-health', to: '/dashboard/security/health' },
  { from: '/profile', to: '/dashboard/security/profile' },
];
