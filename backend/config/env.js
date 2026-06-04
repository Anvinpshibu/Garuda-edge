require('dotenv').config();

const requiredInProduction = ['JWT_SECRET', 'JWT_REFRESH_SECRET', 'DATABASE_URL'];

function getEnv(name, fallback) {
  const value = process.env[name];
  if (value !== undefined && value !== '') {
    return value;
  }
  if (process.env.NODE_ENV === 'production' && requiredInProduction.includes(name)) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return fallback;
}

const proxyMode = process.env.EDGE_PROXY_MODE === 'true';
const edgePublicUrl = process.env.EDGE_PUBLIC_URL || null;

function resolveFrontendUrl() {
  if (process.env.FRONTEND_URL) return process.env.FRONTEND_URL;
  if (proxyMode && edgePublicUrl) return edgePublicUrl.replace(/\/$/, '');
  return 'http://localhost:5173';
}

function resolveInferenceInternalUrl() {
  if (process.env.INFERENCE_SERVICE_URL) return process.env.INFERENCE_SERVICE_URL;
  const port = Number(process.env.EDGE_INFERENCE_PORT) || 8000;
  return `http://127.0.0.1:${port}`;
}

const config = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT) || 5000,
  edgeHost: process.env.EDGE_HOST || '0.0.0.0',
  edgePublicUrl,
  proxyMode,
  trustProxy: proxyMode || process.env.TRUST_PROXY === 'true',
  nginxPort: Number(process.env.EDGE_NGINX_PORT) || 80,
  databaseUrl: process.env.DATABASE_URL,
  directUrl: process.env.DIRECT_URL,
  jwtSecret: getEnv('JWT_SECRET', 'garuda_edge_dev_access_secret_change_me'),
  jwtRefreshSecret: getEnv('JWT_REFRESH_SECRET', 'garuda_edge_dev_refresh_secret_change_me'),
  accessTokenTtl: getEnv('JWT_ACCESS_EXPIRES_IN', '15m'),
  refreshTokenTtlDays: Number(getEnv('JWT_REFRESH_EXPIRES_DAYS', '7')),
  frontendUrl: resolveFrontendUrl(),
  cookieSecure: process.env.COOKIE_SECURE === 'true',
  inferenceServiceUrl: resolveInferenceInternalUrl(),
  inferencePublicUrl: process.env.INFERENCE_PUBLIC_URL || '/inference',
  inferenceApiKey: getEnv('INFERENCE_API_KEY', 'garuda_inference_dev_key'),
  edgeIngestApiKey: process.env.EDGE_INGEST_API_KEY || null,
};

function buildCorsOrigins(frontendUrl) {
  const origins = new Set([
    frontendUrl,
    'http://localhost:5173',
    'http://127.0.0.1:5173',
    'http://localhost',
    'http://127.0.0.1',
  ]);

  if (edgePublicUrl) {
    origins.add(edgePublicUrl.replace(/\/$/, ''));
    if (!proxyMode) {
      origins.add(`${edgePublicUrl.replace(/\/$/, '')}:5173`);
    }
  }

  if (!proxyMode) {
    try {
      const parsed = new URL(frontendUrl);
      if (parsed.hostname && parsed.hostname !== 'localhost') {
        origins.add(`http://${parsed.hostname}:5173`);
        origins.add(`http://${parsed.hostname}`);
      }
    } catch {
      // ignore
    }
  }

  return [...origins].filter(Boolean);
}

module.exports = config;
module.exports.buildCorsOrigins = buildCorsOrigins;
