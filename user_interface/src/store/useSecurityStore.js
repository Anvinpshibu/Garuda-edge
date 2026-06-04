import { create } from 'zustand';

const initialCameras = [
  {
    id: 'cam-1',
    name: 'Gate Entrance',
    location: 'North Gate Perimeter',
    status: 'online',
    recording: true,
    fps: 30,
    latency: '42ms',
    quality: '1080p',
    detectionStatus: 'No Threats',
    threatActive: false,
  },
  {
    id: 'cam-2',
    name: 'Parking Area',
    location: 'South Lot C',
    status: 'online',
    recording: true,
    fps: 29,
    latency: '68ms',
    quality: '1080p',
    detectionStatus: 'No Threats',
    threatActive: false,
  },
  {
    id: 'cam-3',
    name: 'Warehouse',
    location: 'Aisle 12 Loading Dock',
    status: 'online',
    recording: true,
    fps: 30,
    latency: '55ms',
    quality: '720p',
    detectionStatus: 'No Threats',
    threatActive: false,
  },
  {
    id: 'cam-4',
    name: 'Lobby',
    location: 'Main Reception Desk',
    status: 'online',
    recording: true,
    fps: 25,
    latency: '85ms',
    quality: '1080p',
    detectionStatus: 'No Threats',
    threatActive: false,
  },
];

const initialAlerts = [
  {
    id: 'alert-1',
    priority: 'Critical',
    timestamp: new Date(Date.now() - 1000 * 60 * 12).toISOString(), // 12 mins ago
    camera: 'Gate Entrance',
    event: 'Unauthorized Access',
    status: 'Active',
    details: 'Unknown individual attempting tailgating through secure turnstile.',
  },
  {
    id: 'alert-2',
    priority: 'Medium',
    timestamp: new Date(Date.now() - 1000 * 60 * 45).toISOString(), // 45 mins ago
    camera: 'Parking Area',
    event: 'Suspicious Activity',
    status: 'Acknowledged',
    details: 'Vehicle idling in fire zone for over 15 minutes.',
  },
  {
    id: 'alert-3',
    priority: 'Low',
    timestamp: new Date(Date.now() - 1000 * 60 * 120).toISOString(), // 2 hours ago
    camera: 'Warehouse',
    event: 'Motion Detection',
    status: 'Resolved',
    details: 'Stray animal triggered movement sensor near external bay.',
  },
  {
    id: 'alert-4',
    priority: 'Critical',
    timestamp: new Date(Date.now() - 1000 * 60 * 180).toISOString(), // 3 hours ago
    camera: 'Lobby',
    event: 'Face Match Detected',
    status: 'Resolved',
    details: 'Blacklisted individual identified by facial recognition node.',
  },
];

const initialLogs = [
  {
    id: 'log-1',
    timestamp: new Date(Date.now() - 1000 * 60 * 2).toISOString(),
    user: 'sec_officer_1',
    event: 'Live Stream Monitor Opened',
    ip: '192.168.1.145',
    status: 'Success',
  },
  {
    id: 'log-2',
    timestamp: new Date(Date.now() - 1000 * 60 * 5).toISOString(),
    user: 'system_node',
    event: 'AI Detection Model Reloaded',
    ip: '127.0.0.1',
    status: 'Success',
  },
  {
    id: 'log-3',
    timestamp: new Date(Date.now() - 1000 * 60 * 12).toISOString(),
    user: 'system_node',
    event: 'Intrusion Alert Generated',
    ip: '192.168.10.42',
    status: 'Success',
  },
  {
    id: 'log-4',
    timestamp: new Date(Date.now() - 1000 * 60 * 15).toISOString(),
    user: 'unauthorized_guest',
    event: 'SSH Access Attempt',
    ip: '45.12.88.19',
    status: 'Blocked',
  },
  {
    id: 'log-5',
    timestamp: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
    user: 'sec_officer_2',
    event: 'Camera PTZ Manual Override',
    ip: '192.168.1.146',
    status: 'Success',
  },
  {
    id: 'log-6',
    timestamp: new Date(Date.now() - 1000 * 60 * 60).toISOString(),
    user: 'admin_user',
    event: 'User Role Changed: user_8 to security',
    ip: '192.168.1.10',
    status: 'Success',
  },
  {
    id: 'log-7',
    timestamp: new Date(Date.now() - 1000 * 60 * 75).toISOString(),
    user: 'unknown_ip',
    event: 'Failed Login Attempt',
    ip: '185.220.101.5',
    status: 'Failed',
  },
];

const useSecurityStore = create((set, get) => ({
  cameras: initialCameras,
  alerts: initialAlerts,
  logs: initialLogs,
  primaryCameraId: 'cam-1',
  aiOverlayEnabled: true,

  toggleCamera: (id) => set((state) => {
    const updated = state.cameras.map((c) => {
      if (c.id === id) {
        const nextStatus = c.status === 'online' ? 'offline' : 'online';
        // Add a log entry for this action
        const newLog = {
          id: `log-${Date.now()}`,
          timestamp: new Date().toISOString(),
          user: 'operator_console',
          event: `Camera '${c.name}' status set to ${nextStatus.toUpperCase()}`,
          ip: '192.168.1.120',
          status: 'Success',
        };
        return { 
          ...c, 
          status: nextStatus,
          detectionStatus: nextStatus === 'offline' ? 'Offline' : 'No Threats',
          threatActive: false
        };
      }
      return c;
    });
    
    // Add the log
    const lastCamera = state.cameras.find((c) => c.id === id);
    const eventName = `Camera '${lastCamera.name}' ${lastCamera.status === 'online' ? 'Disabled' : 'Enabled'}`;
    const newLog = {
      id: `log-${Date.now()}`,
      timestamp: new Date().toISOString(),
      user: 'operator_console',
      event: eventName,
      ip: '192.168.1.120',
      status: 'Success',
    };

    return { 
      cameras: updated,
      logs: [newLog, ...state.logs]
    };
  }),

  setPrimaryCamera: (id) => set({ primaryCameraId: id }),
  
  toggleAiOverlay: () => set((state) => ({ aiOverlayEnabled: !state.aiOverlayEnabled })),
  
  changeCameraQuality: (id, quality) => set((state) => ({
    cameras: state.cameras.map((c) => c.id === id ? { ...c, quality } : c)
  })),

  triggerSimulatedAlert: (camId, threatType = 'Unauthorized Access') => set((state) => {
    const camera = state.cameras.find((c) => c.id === camId);
    if (!camera || camera.status === 'offline') return {};

    const alertId = `alert-${Date.now()}`;
    const newAlert = {
      id: alertId,
      priority: threatType === 'Motion Detection' ? 'Low' : threatType === 'Face Match Detected' ? 'Medium' : 'Critical',
      timestamp: new Date().toISOString(),
      camera: camera.name,
      event: threatType,
      status: 'Active',
      details: `Simulated live edge AI trigger: ${threatType} detected on ${camera.name}.`,
    };

    const newLog = {
      id: `log-${Date.now()}`,
      timestamp: new Date().toISOString(),
      user: 'edge_ai_engine',
      event: `AI Detection: ${threatType} at ${camera.name}`,
      ip: '127.0.0.1',
      status: 'Success',
    };

    const updatedCameras = state.cameras.map((c) => {
      if (c.id === camId) {
        return {
          ...c,
          threatActive: true,
          detectionStatus: threatType,
        };
      }
      return c;
    });

    return {
      cameras: updatedCameras,
      alerts: [newAlert, ...state.alerts],
      logs: [newLog, ...state.logs],
    };
  }),

  resolveAlert: (alertId) => set((state) => {
    const alert = state.alerts.find((a) => a.id === alertId);
    if (!alert) return {};

    const updatedAlerts = state.alerts.map((a) => 
      a.id === alertId ? { ...a, status: 'Resolved' } : a
    );

    // If there are no other active alerts for this camera, reset its threat status
    const remainingActiveAlertsForCam = updatedAlerts.filter(
      (a) => a.camera === alert.camera && a.status === 'Active'
    );

    const updatedCameras = state.cameras.map((c) => {
      if (c.name === alert.camera && remainingActiveAlertsForCam.length === 0) {
        return { ...c, threatActive: false, detectionStatus: 'No Threats' };
      }
      return c;
    });

    const newLog = {
      id: `log-${Date.now()}`,
      timestamp: new Date().toISOString(),
      user: 'operator_console',
      event: `Resolved Threat: ${alert.event} at ${alert.camera}`,
      ip: '192.168.1.120',
      status: 'Success',
    };

    return {
      alerts: updatedAlerts,
      cameras: updatedCameras,
      logs: [newLog, ...state.logs],
    };
  }),

  acknowledgeAlert: (alertId) => set((state) => {
    const alert = state.alerts.find((a) => a.id === alertId);
    if (!alert) return {};

    const updatedAlerts = state.alerts.map((a) => 
      a.id === alertId ? { ...a, status: 'Acknowledged' } : a
    );

    const newLog = {
      id: `log-${Date.now()}`,
      timestamp: new Date().toISOString(),
      user: 'operator_console',
      event: `Acknowledged Threat: ${alert.event} at ${alert.camera}`,
      ip: '192.168.1.120',
      status: 'Success',
    };

    return {
      alerts: updatedAlerts,
      logs: [newLog, ...state.logs],
    };
  }),

  addManualLog: (event, user = 'operator_console', status = 'Success') => set((state) => {
    const newLog = {
      id: `log-${Date.now()}`,
      timestamp: new Date().toISOString(),
      user,
      event,
      ip: '192.168.1.120',
      status,
    };
    return {
      logs: [newLog, ...state.logs]
    };
  }),

  // Periodically fluctuate FPS and latency of online cameras to look alive
  fluctuateCameras: () => set((state) => {
    const updated = state.cameras.map((c) => {
      if (c.status === 'offline') return c;
      const fpsDelta = Math.floor(Math.random() * 3) - 1; // -1, 0, 1
      const nextFps = Math.max(20, Math.min(30, c.fps + fpsDelta));
      
      const currentLatencyVal = parseInt(c.latency);
      const latencyDelta = Math.floor(Math.random() * 9) - 4; // -4 to +4
      const nextLatencyVal = Math.max(30, Math.min(250, currentLatencyVal + latencyDelta));
      
      return {
        ...c,
        fps: nextFps,
        latency: `${nextLatencyVal}ms`,
      };
    });
    return { cameras: updated };
  }),
}));

export default useSecurityStore;
