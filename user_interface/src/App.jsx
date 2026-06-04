import { Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'sonner';
import { PERMISSIONS } from './rbac/permissions';

import ProtectedRoute, {
  GuestRoute,
  RoleBasedRoute,
  PermissionRoute,
} from './components/auth/ProtectedRoute';
import DashboardLayout from './pages/dashboard/DashboardLayout';
import LoginPage from './pages/auth/LoginPage';
import Unauthorized from './pages/errors/Unauthorized';
import NotFoundPage from './pages/errors/NotFoundPage';
import DashboardIndexRedirect from './components/routing/DashboardIndexRedirect';
import { SECURITY_ROUTE_ALIASES } from './routes';

import SecurityDashboard from './pages/dashboard/SecurityDashboard';
import Alerts from './pages/Alerts';
import Analytics from './pages/Analytics';
import CameraMonitoringPage from './pages/cameras/CameraMonitoringPage';
import CameraManagementPage from './pages/cameras/CameraManagementPage';
import CameraDetailPage from './pages/cameras/CameraDetailPage';
import EdgeAdminMonitoringPage from './pages/monitoring/EdgeAdminMonitoringPage';

import AdminDashboard from './pages/dashboard/AdminDashboard';
import EdgeHealth from './pages/EdgeHealth';
import EdgeStorage from './pages/dashboard/admin/EdgeStorage';
import EdgeAdminUsers from './pages/edge-admin/EdgeAdminUsers';

import Runtime from './pages/Runtime';
import Deployments from './pages/Deployments';
import Detections from './pages/Detections';
import Timeline from './pages/Timeline';
import Playback from './pages/Playback';
import Logs from './pages/health/LogsPage';
import Exports from './pages/Exports';
import Diagnostics from './pages/health/DiagnosticsPage';
import Settings from './pages/Settings';
import ProfilePage from './pages/profile/ProfilePage';
import { ROLES } from './rbac/roles';

function App() {
  return (
    <>
      <Toaster position="top-right" richColors closeButton />
      <Routes>
        <Route path="/" element={<Navigate to="/auth/security-login" replace />} />

        <Route element={<GuestRoute expectedRole={ROLES.SECURITY} />}>
          <Route
            path="/auth/security-login"
            element={<LoginPage role={ROLES.SECURITY} title="Security Login" />}
          />
        </Route>

        <Route element={<GuestRoute expectedRole={ROLES.EDGE_ADMIN} />}>
          <Route
            path="/auth/edge-admin-login"
            element={<LoginPage role={ROLES.EDGE_ADMIN} title="Edge Admin Login" />}
          />
        </Route>

        <Route path="/auth/developer-login" element={<Navigate to="/auth/edge-admin-login" replace />} />
        <Route path="/auth/admin-login" element={<Navigate to="/auth/edge-admin-login" replace />} />

        <Route path="/unauthorized" element={<Unauthorized />} />

        {SECURITY_ROUTE_ALIASES.map(({ from, to }) => (
          <Route key={from} path={from} element={<Navigate to={to} replace />} />
        ))}

        <Route path="/dashboard" element={<ProtectedRoute />}>
          <Route element={<DashboardLayout />}>
            <Route index element={<DashboardIndexRedirect />} />
            <Route element={<RoleBasedRoute allowedRoles={[ROLES.SECURITY]} />}>
              <Route path="security" element={<SecurityDashboard />} />
              <Route element={<PermissionRoute permission={PERMISSIONS.MONITORING_VIEW} />}>
                <Route path="security/monitoring" element={<CameraMonitoringPage />} />
              </Route>
              <Route element={<PermissionRoute permission={PERMISSIONS.ALERT_VIEW} />}>
                <Route path="security/alerts" element={<Alerts playbackPath="/dashboard/security/playback" />} />
              </Route>
              <Route element={<PermissionRoute permission={PERMISSIONS.DETECTION_VIEW} />}>
                <Route path="security/detections" element={<Detections playbackPath="/dashboard/security/playback" />} />
              </Route>
              <Route element={<PermissionRoute permission={PERMISSIONS.ANALYTICS_VIEW} />}>
                <Route path="security/analytics" element={<Analytics />} />
              </Route>
              <Route element={<PermissionRoute permission={PERMISSIONS.PLAYBACK_VIEW} />}>
                <Route path="security/playback" element={<Playback />} />
              </Route>
              <Route element={<PermissionRoute permission={PERMISSIONS.TIMELINE_VIEW} />}>
                <Route path="security/timeline" element={<Timeline />} />
              </Route>
              <Route element={<PermissionRoute permission={PERMISSIONS.EDGE_HEALTH_VIEW} />}>
                <Route path="security/health" element={<EdgeHealth />} />
              </Route>
              <Route element={<PermissionRoute permission={PERMISSIONS.PROFILE_VIEW} />}>
                <Route path="security/profile" element={<ProfilePage />} />
              </Route>
            </Route>

            <Route element={<RoleBasedRoute allowedRoles={[ROLES.EDGE_ADMIN]} />}>
              <Route path="edge-admin" element={<AdminDashboard />} />
              <Route element={<PermissionRoute permission={PERMISSIONS.CAMERA_VIEW} />}>
                <Route path="edge-admin/cameras" element={<CameraManagementPage />} />
                <Route
                  path="edge-admin/cameras/:cameraId"
                  element={<CameraDetailPage basePath="/dashboard/edge-admin/cameras" />}
                />
              </Route>
              <Route element={<PermissionRoute permission={PERMISSIONS.RUNTIME_VIEW} />}>
                <Route path="edge-admin/runtime" element={<Runtime />} />
              </Route>
              <Route element={<PermissionRoute permission={PERMISSIONS.MODEL_MANAGE} />}>
                <Route path="edge-admin/models" element={<Deployments />} />
              </Route>
              <Route element={<PermissionRoute permission={PERMISSIONS.DEPLOYMENT_MANAGE} />}>
                <Route path="edge-admin/deployments" element={<Deployments />} />
              </Route>
              <Route element={<PermissionRoute permission={PERMISSIONS.MONITORING_VIEW} />}>
                <Route path="edge-admin/streams" element={<EdgeAdminMonitoringPage />} />
              </Route>
              <Route element={<PermissionRoute permission={PERMISSIONS.DETECTION_VIEW} />}>
                <Route path="edge-admin/detections" element={<Detections playbackPath="/dashboard/edge-admin/playback" />} />
              </Route>
              <Route element={<PermissionRoute permission={PERMISSIONS.TIMELINE_VIEW} />}>
                <Route path="edge-admin/timeline" element={<Timeline />} />
              </Route>
              <Route element={<PermissionRoute permission={PERMISSIONS.PLAYBACK_VIEW} />}>
                <Route path="edge-admin/playback" element={<Playback />} />
              </Route>
              <Route element={<PermissionRoute permission={PERMISSIONS.ANALYTICS_VIEW} />}>
                <Route path="edge-admin/analytics" element={<Analytics />} />
              </Route>
              <Route element={<PermissionRoute permission={PERMISSIONS.EDGE_HEALTH_VIEW} />}>
                <Route path="edge-admin/edge-health" element={<EdgeHealth />} />
              </Route>
              <Route element={<PermissionRoute permission={PERMISSIONS.ALERT_VIEW} />}>
                <Route path="edge-admin/alerts" element={<Alerts playbackPath="/dashboard/edge-admin/playback" />} />
              </Route>
              <Route element={<PermissionRoute permission={PERMISSIONS.STORAGE_MANAGE} />}>
                <Route path="edge-admin/storage" element={<EdgeStorage />} />
              </Route>
              <Route element={<PermissionRoute permission={PERMISSIONS.LOG_VIEW} />}>
                <Route path="edge-admin/logs" element={<Logs />} />
              </Route>
              <Route element={<PermissionRoute permission={PERMISSIONS.DIAGNOSTICS_VIEW} />}>
                <Route path="edge-admin/diagnostics" element={<Diagnostics />} />
              </Route>
              <Route element={<PermissionRoute permission={PERMISSIONS.EXPORT_MANAGE} />}>
                <Route path="edge-admin/exports" element={<Exports />} />
              </Route>
              <Route element={<PermissionRoute permission={PERMISSIONS.SETTINGS_MANAGE} />}>
                <Route path="edge-admin/settings" element={<Settings />} />
              </Route>
              <Route element={<PermissionRoute permission={PERMISSIONS.PROFILE_VIEW} />}>
                <Route path="edge-admin/profile" element={<ProfilePage />} />
              </Route>
              <Route element={<PermissionRoute permission={PERMISSIONS.USER_MANAGE} />}>
                <Route path="edge-admin/users" element={<EdgeAdminUsers />} />
              </Route>
            </Route>
          </Route>
        </Route>

        <Route path="/dashboard/admin/*" element={<Navigate to="/dashboard/edge-admin" replace />} />
        <Route path="/dashboard/developer/*" element={<Navigate to="/dashboard/edge-admin" replace />} />
        <Route path="/dashboard/security/cameras" element={<Navigate to="/dashboard/security/monitoring" replace />} />
        <Route path="/dashboard/security/streams" element={<Navigate to="/dashboard/security/monitoring" replace />} />
        <Route path="/dashboard/security/runtime" element={<Navigate to="/dashboard/security" replace />} />
        <Route path="/dashboard/security/logs" element={<Navigate to="/dashboard/security" replace />} />

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </>
  );
}

export default App;
