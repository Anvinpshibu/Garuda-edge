import { create } from 'zustand';

const useDashboardStore = create((set) => ({
  activeMenu: 'Overview',
  setActiveMenu: (menu) => set({ activeMenu: menu }),
  
  systemStats: {
    inferences: '142,893',
    inferencesGrowth: '+12.4%',
    activeStreams: '24 / 24',
    activeStreamsStatus: 'stable',
    activeDeployments: '8',
    criticalAlerts: '2',
    criticalAlertsChange: '-50%'
  },
  
  healthMetrics: {
    cpu: 29.5,
    gpu: 83.8,
    ram: 56.8
  },
  
  throughputData: [
    { name: 'YOLOv8-N', value: 95 },
    { name: 'FaceNet', value: 45 },
    { name: 'LPRNet', value: 65 },
    { name: 'ResNet50', value: 30 }
  ],
  
  chartData: [
    { time: '1:00', value: 4500 },
    { time: '3:00', value: 2000 },
    { time: '5:00', value: 7200 },
    { time: '7:00', value: 6200 },
    { time: '9:00', value: 3200 },
    { time: '11:00', value: 6500 },
    { time: '13:00', value: 6800 },
    { time: '15:00', value: 3000 },
    { time: '17:00', value: 6200 },
    { time: '19:00', value: 3500 },
    { time: '21:00', value: 6800 },
    { time: '23:00', value: 5000 },
  ],

  hardwareMetrics: {
    cpu: { usage: 55.8, model: 'Intel Xeon W-3375 • 32 Cores', cores: 32, freq: '3.4 GHz', threads: 64 },
    gpu: { usage: 53.6, model: 'NVIDIA RTX A6000 • CUDA 12.2', vram: '24GB', cores: 10752, driver: '535.86' },
    memory: { usage: 69.4, total: '256GB', current: '175.5 GB', slots: '8/8', speed: '4800MHz', ecc: 'Active' },
    temperature: { value: 59.0, model: 'Thermal Management • RTX A6000', fan: '1739RPM', tdp: '300W', throttle: 'None' }
  },

  hardwareHistory: [
    { time: '10:00', cpu: 45, gpu: 50, ram: 60, power: 280 },
    { time: '10:10', cpu: 55, gpu: 45, ram: 65, power: 300 },
    { time: '10:20', cpu: 50, gpu: 60, ram: 70, power: 310 },
    { time: '10:30', cpu: 65, gpu: 55, ram: 68, power: 305 },
    { time: '10:40', cpu: 60, gpu: 52, ram: 69, power: 315 },
    { time: '10:50', cpu: 55, gpu: 53, ram: 70, power: 310 },
  ],

  runtimeEngines: [
    { name: 'ONNX Runtime', version: 'v1.15.1', memory: '4096 MB', jobs: 3, status: 'active' },
    { name: 'TensorRT', version: 'v8.6.1', memory: '8192 MB', jobs: 3, status: 'active' }
  ],

  activeJobs: [
    { model: 'YOLOv8-Nano', target: 'Front Gate', fps: 30.0, status: 'running' },
    { model: 'FaceNet', target: 'Loading Dock', fps: 15.0, status: 'running' },
    { model: 'LPRNet', target: 'Warehouse A', fps: 24.0, status: 'running' }
  ],

  latencyData: [
    { name: 'Inference', value: 65, color: '#000000' },
    { name: 'Pre-processing', value: 20, color: '#111827' },
    { name: 'Post-processing', value: 10, color: '#1F2937' },
    { name: 'NMS', value: 5, color: '#374151' }
  ],

  streamsData: [
    { id: 1, location: 'Front Gate', url: 'rtsp://camera1/stream', fps: 17.7, bitrate: '5.3 Mbps', latency: '398 ms', reconnects: 0, status: 'Healthy' },
    { id: 2, location: 'Loading Dock', url: 'rtsp://camera2/stream', fps: 34.3, bitrate: '4.3 Mbps', latency: '101 ms', reconnects: 2, status: 'Warning' },
    { id: 3, location: 'Warehouse A', url: 'rtsp://camera3/stream', fps: 36.4, bitrate: '9.2 Mbps', latency: '109 ms', reconnects: 0, status: 'Healthy' },
    { id: 4, location: 'Warehouse B', url: 'rtsp://camera4/stream', fps: 34.5, bitrate: '7.8 Mbps', latency: '542 ms', reconnects: 5, status: 'Error' },
    { id: 5, location: 'Perimeter East', url: 'rtsp://camera5/stream', fps: 28.6, bitrate: '6.1 Mbps', latency: '112 ms', reconnects: 0, status: 'Healthy' },
    { id: 6, location: 'Perimeter West', url: 'rtsp://camera6/stream', fps: 33.8, bitrate: '5.9 Mbps', latency: '105 ms', reconnects: 0, status: 'Healthy' }
  ],

  deployments: [
    { model: 'YOLOv8-Nano', version: 'v2.1.0', runtime: 'TensorRT', status: 'Live', uptime: '14d 2h', inferences: '1,450,230' },
    { model: 'FaceNet', version: 'v1.4.2', runtime: 'ONNX', status: 'Live', uptime: '5d 12h', inferences: '340,500' },
    { model: 'LPRNet', version: 'v3.0.0', runtime: 'TensorRT', status: 'Deploying...', uptime: '0m', inferences: '0' }
  ],

  detectionResults: [
    { id: 1, class: 'Person', confidence: 98.0, location: 'Front Gate', time: '14:24:40' },
    { id: 2, class: 'Vehicle', confidence: 95.0, location: 'Loading Dock', time: '14:24:35' },
    { id: 3, class: 'Forklift', confidence: 88.0, location: 'Warehouse A', time: '14:24:25' },
    { id: 4, class: 'Person', confidence: 92.0, location: 'Warehouse A', time: '14:24:15' }
  ],

  timelineEvents: [
    { type: 'Person detected', confidence: '98.0%', location: 'Front Gate', time: '14:24:40' },
    { type: 'Vehicle detected', confidence: '95.0%', location: 'Loading Dock', time: '14:24:35' },
    { type: 'Forklift detected', confidence: '88.0%', location: 'Warehouse A', time: '14:24:25' },
    { type: 'Person detected', confidence: '92.0%', location: 'Warehouse A', time: '14:24:15' }
  ],

  detectionAnalytics: [
    { name: '08:00', person: 20, vehicle: 15, forklift: 5 },
    { name: '10:00', person: 45, vehicle: 30, forklift: 12 },
    { name: '12:00', person: 80, vehicle: 45, forklift: 18 },
    { name: '14:00', person: 60, vehicle: 35, forklift: 15 },
    { name: '16:00', person: 90, vehicle: 50, forklift: 22 },
    { name: '18:00', person: 70, vehicle: 40, forklift: 10 },
  ],

  deploymentQueue: [
    { model: 'EfficientDet v1.1', status: 'Queued' }
  ],

  eventTimeline: [
    { 
      id: 1, 
      category: 'Security', 
      level: 'CRITICAL', 
      message: 'Unauthorized person detected at Loading Dock', 
      timestamp: '11/05/2026, 14:19:40',
      type: 'security'
    },
    { 
      id: 2, 
      category: 'System', 
      level: 'WARNING', 
      message: 'Camera 4 latency exceeded 400ms threshold', 
      timestamp: '11/05/2026, 14:09:40',
      type: 'system'
    },
    { 
      id: 3, 
      category: 'Deployment', 
      level: 'INFO', 
      message: 'Model YoloV8-Nano successfully deployed', 
      timestamp: '11/05/2026, 13:39:40',
      type: 'deployment'
    }
  ],

  eventClips: [
    { id: 1, title: 'Security Alert', location: 'Front Gate', time: '14:23:05', duration: '0:45' },
    { id: 2, title: 'Motion Detected', location: 'Loading Dock', time: '12:15:22', duration: '1:20' },
    { id: 3, title: 'Vehicle Entered', location: 'Warehouse A', time: '09:45:10', duration: '0:30' },
    { id: 4, title: 'Perimeter Breach', location: 'Front Gate', time: '08:12:00', duration: '2:15' }
  ],

  timelineThumbnails: [
    { time: '14:20:00' },
    { time: '14:21:00' },
    { time: '14:22:00' },
    { time: '14:23:00' },
    { time: '14:24:00' },
    { time: '14:25:00' }
  ],

  logsData: [
    { time: '14:24:35', level: 'INFO', service: '[Runtime]', message: 'Initialized TensorRT engine' },
    { time: '14:24:36', level: 'DEBUG', service: '[StreamManager]', message: 'Connecting to RTSP cam-1' },
    { time: '14:24:38', level: 'WARN', service: '[StreamManager]', message: 'Frame drop detected on cam-4' },
    { time: '14:24:40', level: 'INFO', service: '[Detections]', message: 'Person detected (98.0%) at Front Gate' },
    { time: '14:24:42', level: 'DEBUG', service: '[Runtime]', message: 'GPU memory allocation successful' },
    { time: '14:24:45', level: 'INFO', service: '[Storage]', message: 'Segment file cam1_1424.mp4 saved' }
  ],

  exportCategories: [
    { title: 'System Logs', id: 'logs' },
    { title: 'Detection Snapshots', id: 'snapshots' },
    { title: 'Video Clips', id: 'clips' },
    { title: 'Analytics Report', id: 'analytics' }
  ],

  responseTimesData: [
    { time: 1, api: 40, db: 5, proxy: 90 },
    { time: 5, api: 45, db: 6, proxy: 95 },
    { time: 10, api: 50, db: 7, proxy: 106 },
    { time: 15, api: 48, db: 6, proxy: 100 },
    { time: 19, api: 52, db: 8, proxy: 110 },
  ],

  healthChecks: [
    { id: 1, service: 'API Gateway', latency: '24ms', status: 'healthy' },
    { id: 2, service: 'Database Connection', latency: '8ms', status: 'healthy' },
    { id: 3, service: 'Message Broker', latency: '12ms', status: 'healthy' },
    { id: 4, service: 'RTSP Proxy', latency: '145ms', status: 'warning' },
    { id: 5, service: 'Inference Engine', latency: '35ms', status: 'healthy' },
    { id: 6, service: 'Storage Volume', latency: '2ms', status: 'healthy' }
  ],

  autoScroll: true,
  toggleAutoScroll: () => set((state) => ({ autoScroll: !state.autoScroll })),

  criticalAlertCount: 1,

  powerStatus: {
    current: 310,
    max: 320,
    status: 'APPROACHING TDP'
  },
  
  gpuUsage: 84,
  settings: {
    // General
    deviceName: 'Edge-Node-Alpha-1',
    edgeNodeId: 'GARUDA-EDGE-001',
    orgName: 'Garuda Intelligence',
    location: 'Main Warehouse - Section A',
    timezone: 'UTC +5:30',
    retentionPeriod: 30,
    telemetryEnabled: true,
    autoSyncTime: true,

    // Notifications
    emailEnabled: true,
    emailAddress: 'admin@garuda-ai.io',
    slackEnabled: false,
    slackWebhook: '',
    telegramEnabled: true,
    telegramBotToken: '58231902:AAF-X...',
    telegramChatId: '@garuda_alerts',
    criticalAlerts: true,
    warningAlerts: true,
    soundAlerts: true,

    // Runtime
    runtimeEngine: 'TensorRT',
    gpuAllocation: 85,
    cpuThreads: 16,
    ramLimit: 12288,
    batchSize: 4,
    fpsCap: 60,
    gpuAcceleration: true,
    lowLatencyMode: true,
  },
  
  apiKeys: [
    { id: 1, name: 'Edge Runtime Key', key: 'garuda_live_kt8291x72901k', lastUsed: '2 mins ago', permissions: 'Full Access', created: '2026-04-12' },
    { id: 2, name: 'Monitoring API Key', key: 'garuda_mon_82910p2910xx', lastUsed: '1 hour ago', permissions: 'Read Only', created: '2026-05-01' },
    { id: 3, name: 'Deployment API Key', key: 'garuda_dep_10291kk0291x', lastUsed: 'Never', permissions: 'Write', created: '2026-05-10' }
  ],

  activeSettingsTab: 'General',
  setActiveSettingsTab: (tab) => set({ activeSettingsTab: tab }),
  
  hasUnsavedChanges: false,
  updateSettings: (key, value) => set((state) => ({ 
    settings: { ...state.settings, [key]: value },
    hasUnsavedChanges: true
  })),
  
  saveSettings: () => set({ hasUnsavedChanges: false }),
  
  addApiKey: (newKey) => set((state) => ({ 
    apiKeys: [...state.apiKeys, { ...newKey, id: Date.now() }] 
  })),
  
  revokeApiKey: (id) => set((state) => ({ 
    apiKeys: state.apiKeys.filter(key => key.id !== id) 
  })),

  currentTime: new Date().toLocaleTimeString('en-US', { hour12: false }),
  updateTime: () => set({ currentTime: new Date().toLocaleTimeString('en-US', { hour12: false }) })
}));

export default useDashboardStore;
