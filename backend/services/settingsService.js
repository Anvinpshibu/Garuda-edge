const settingsRepo = require('../repositories/settingsRepository');
const { resolveScope } = require('../repositories/watchQuery');

const DEFAULT_SETTINGS = {
  general: {
    deviceName: 'GARUDA EDGE Node',
    timezone: 'UTC',
    location: '',
    retentionPeriod: 30,
  },
  security: {
    sessionTimeoutMinutes: 15,
    requireMfa: false,
  },
  notifications: {
    emailAlerts: true,
    pushAlerts: true,
    criticalOnly: false,
  },
  runtime: {
    targetFps: 15,
    inferenceIntervalMs: 500,
    detectionCooldownSec: 5,
  },
  edgeNode: {
    autoRestartPipeline: true,
    maxReconnectAttempts: 5,
  },
  appearance: {
    theme: 'light',
    compactMode: false,
  },
  refresh: {
    alertsMs: 5000,
    monitoringMs: 10000,
    headcountMs: 15000,
    deviceHealthMs: 20000,
  },
  stream: {
    hlsSegmentSec: 2,
    lowLatencyMode: true,
  },
};

function deepMerge(base, patch) {
  const out = { ...base };
  for (const [key, val] of Object.entries(patch || {})) {
    if (val && typeof val === 'object' && !Array.isArray(val)) {
      out[key] = deepMerge(base[key] || {}, val);
    } else {
      out[key] = val;
    }
  }
  return out;
}

async function getSettings(user, query = {}) {
  const scope = resolveScope(query, user);
  const row = await settingsRepo.findScoped(scope, user.user_id || user.id);
  const settings = deepMerge(DEFAULT_SETTINGS, row?.settings || {});

  return {
    settings,
    scope,
    updated_at: row?.updatedAt || null,
  };
}

async function patchSettings(user, body = {}) {
  const scope = resolveScope(body, user);
  const current = await getSettings(user, scope);
  const next = deepMerge(current.settings, body.settings || body);
  const row = await settingsRepo.upsertScoped(scope, user.user_id || user.id, next);

  return {
    settings: next,
    scope,
    updated_at: row.updatedAt,
  };
}

module.exports = {
  DEFAULT_SETTINGS,
  getSettings,
  patchSettings,
};
