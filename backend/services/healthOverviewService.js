const watchService = require('./watchService');

async function getHealthOverview(user, query = {}) {
  const deviceHealth = await watchService.getDeviceHealth({ ...query, limit: 5, page: 1 }, user);
  const metrics = deviceHealth?.summary?.metrics || {};

  return {
    overview: {
      health_state: metrics.health_state || 'unknown',
      cpu_usage: metrics.cpu_usage ?? null,
      gpu_usage: metrics.gpu_usage ?? null,
      ram_usage: metrics.ram_usage ?? null,
      disk_usage: metrics.disk_usage ?? null,
      uptime_sec: metrics.uptime_sec ?? null,
    },
    services: [
      {
        id: 'edge-api',
        name: 'GARUDA EDGE API',
        status: 'online',
      },
      {
        id: 'inference',
        name: 'AI Inference Runtime',
        status: metrics.health_state === 'healthy' ? 'online' : metrics.health_state === 'degraded' ? 'degraded' : 'unknown',
      },
    ],
    timeline: deviceHealth?.items?.slice(0, 10) || [],
    alerts: [],
    meta: { source: 'watch-device-health' },
  };
}

async function getHealthMetrics(user, query) {
  const data = await getHealthOverview(user, query);
  return { metrics: data.overview, services: data.services };
}

module.exports = {
  getHealthOverview,
  getHealthMetrics,
};
