const fs = require('fs');
const path = require('path');
const { PATHS, DEFAULTS } = require('./constants');
const { detectLanIp, buildPublicUrl } = require('./detectLanIp');

function parseEnvFile(content) {
  const result = {};
  for (const line of content.split('\n')) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    let value = trimmed.slice(eq + 1).trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }
    result[key] = value;
  }
  return result;
}

function loadEnvFiles() {
  const merged = { ...DEFAULTS };
  const candidates = [
    path.join(PATHS.root, '.env'),
    path.join(PATHS.config, 'edge.env'),
    path.join(PATHS.config, 'edge.env.local'),
  ];

  for (const file of candidates) {
    if (!fs.existsSync(file)) continue;
    Object.assign(merged, parseEnvFile(fs.readFileSync(file, 'utf8')));
  }

  return merged;
}

function resolveConfig(raw = loadEnvFiles()) {
  const lanIp = detectLanIp(raw.EDGE_LAN_IP || raw.edgeLanIp || 'auto');
  const publicBase = buildPublicUrl(raw).replace(/\/$/, '');
  const hostIp = publicBase.replace(/^https?:\/\//, '').split(':')[0] || lanIp;

  const backendPort = Number(raw.EDGE_BACKEND_PORT || raw.backendPort || DEFAULTS.backendPort);
  const frontendPort = Number(raw.EDGE_FRONTEND_PORT || raw.frontendPort || DEFAULTS.frontendPort);
  const inferencePort = Number(raw.EDGE_INFERENCE_PORT || raw.inferencePort || DEFAULTS.inferencePort);
  const nginxPort = Number(raw.EDGE_NGINX_PORT || 80);
  const edgeHost = raw.EDGE_HOST || raw.edgeHost || DEFAULTS.edgeHost;
  const proxyMode = raw.EDGE_PROXY_MODE === 'true';

  const internalBackend = `http://127.0.0.1:${backendPort}`;
  const internalFrontend = `http://127.0.0.1:${frontendPort}`;
  const internalInference = `http://127.0.0.1:${inferencePort}`;

  const applianceUrl = proxyMode
    ? publicBase
    : `http://${hostIp}:${frontendPort}`;

  const backendUrl = proxyMode ? `${publicBase}/api`.replace('/api/api', '/api') : `http://${hostIp}:${backendPort}`;
  const frontendUrl = proxyMode ? publicBase : `http://${hostIp}:${frontendPort}`;
  const inferenceUrl = proxyMode ? `${publicBase}/inference` : `http://${hostIp}:${inferencePort}`;
  const wsBase = proxyMode ? `ws://${hostIp}${nginxPort === 80 ? '' : `:${nginxPort}`}` : `ws://${hostIp}:${backendPort}`;

  return {
    ...raw,
    edgeHost,
    lanIp: hostIp,
    publicUrl: publicBase,
    applianceUrl,
    proxyMode,
    nginxPort,
    backendPort,
    frontendPort,
    inferencePort,
    backendUrl: proxyMode ? publicBase : `http://${hostIp}:${backendPort}`,
    frontendUrl,
    inferenceUrl,
    wsBase,
    internalBackend,
    internalFrontend,
    internalInference,
    databaseUrl: raw.DATABASE_URL || raw.databaseUrl || '',
    directUrl: raw.DIRECT_URL || raw.directUrl || '',
    inferenceApiKey: raw.INFERENCE_API_KEY || raw.inferenceApiKey || DEFAULTS.inferenceApiKey,
    edgeIngestApiKey: raw.EDGE_INGEST_API_KEY || raw.edgeIngestApiKey || '',
    autoRestart: raw.EDGE_AUTO_RESTART === 'true',
    inferenceEnabled: raw.INFERENCE_ENABLED !== 'false',
    inferenceAutoStart: raw.INFERENCE_AUTO_START !== 'false',
  };
}

module.exports = { loadEnvFiles, parseEnvFile, resolveConfig };
