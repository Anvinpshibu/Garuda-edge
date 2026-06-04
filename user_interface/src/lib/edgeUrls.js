/**
 * GARUDA EDGE — centralized proxy-safe URL resolution
 * Access via http://192.168.199.3 (no ports) when behind Nginx
 */

export const WS_PATHS = {
  monitoring: '/ws/monitoring',
  runtime: '/ws/runtime',
  detections: '/ws/detections',
  alerts: '/ws/alerts',
  analytics: '/ws/analytics',
  health: '/ws/health',
};

/** Detect appliance/proxy context (port 80/443 or explicit env) */
export function isProxyMode() {
  if (import.meta.env.VITE_PROXY_MODE === 'true') return true;
  if (import.meta.env.VITE_USE_RELATIVE_URLS === 'true') return true;

  if (typeof window !== 'undefined') {
    const port = window.location.port;
    return port === '' || port === '80' || port === '443';
  }

  return false;
}

function browserOrigin() {
  if (typeof window !== 'undefined' && window.location?.origin) {
    return window.location.origin;
  }
  const configured = import.meta.env.VITE_EDGE_ORIGIN;
  return configured ? configured.replace(/\/$/, '') : '';
}

function wsProtocol() {
  if (typeof window !== 'undefined') {
    return window.location.protocol === 'https:' ? 'wss:' : 'ws:';
  }
  const origin = browserOrigin();
  return origin.startsWith('https') ? 'wss:' : 'ws:';
}

/** API base — `/api` behind nginx (→ edge :5001); VITE_API_BASE_URL when not proxied */
export function getApiBaseUrl() {
  const baseUrl = import.meta.env.VITE_API_BASE_URL;
  const configured = import.meta.env.VITE_API_URL;

  if (isProxyMode()) {
    return '/api';
  }

  if (baseUrl?.startsWith('http')) {
    return baseUrl.replace(/\/$/, '');
  }

  if (configured?.startsWith('/')) {
    return configured.replace(/\/$/, '');
  }

  if (configured?.startsWith('http')) {
    return configured.replace(/\/$/, '');
  }

  // Direct dev fallback (Vite on :5173 with proxy)
  return '/api';
}

export function getApiOrigin() {
  const base = getApiBaseUrl();
  if (base.startsWith('http')) {
    try {
      return new URL(base).origin;
    } catch {
      return browserOrigin();
    }
  }
  return browserOrigin();
}

/**
 * Build WebSocket URL — always includes /ws/{service} path
 * @param {string} path e.g. /ws/monitoring
 */
export function buildWsUrl(path) {
  const normalized = path?.startsWith('/') ? path : `/${path || ''}`;

  if (!normalized.startsWith('/ws/')) {
    console.warn(`[edgeUrls] Invalid WebSocket path "${path}", defaulting to /ws/monitoring`);
    return buildWsUrl(WS_PATHS.monitoring);
  }

  if (typeof window !== 'undefined') {
    return `${wsProtocol()}//${window.location.host}${normalized}`;
  }

  const origin = browserOrigin();
  if (origin) {
    const host = origin.replace(/^https?:\/\//, '');
    return `${wsProtocol()}//${host}${normalized}`;
  }

  return normalized;
}

/** Resolve HLS / stream / asset paths for same-origin proxy */
export function resolveAssetUrl(relativePath) {
  if (!relativePath) return null;
  if (relativePath.startsWith('http://') || relativePath.startsWith('https://')) {
    return relativePath;
  }

  let path = relativePath.startsWith('/') ? relativePath : `/${relativePath}`;

  // Legacy HLS API path → proxy path
  const legacy = path.match(/^\/api\/v1\/streams\/([^/]+)\/hls\/(.+)$/);
  if (legacy) {
    path = `/streams/${legacy[1]}/${legacy[2]}`;
  }

  return `${browserOrigin()}${path}`;
}

export function getInferenceBaseUrl() {
  if (isProxyMode()) return '/inference';
  const configured = import.meta.env.VITE_INFERENCE_URL;
  if (configured?.startsWith('/')) return configured.replace(/\/$/, '');
  if (configured?.startsWith('http')) return configured.replace(/\/$/, '');
  return '/inference';
}

export function resolveInferenceUrl(path) {
  if (!path) return null;
  if (path.startsWith('http')) return path;
  const base = getInferenceBaseUrl();
  const suffix = path.startsWith('/') ? path : `/${path}`;
  if (base.startsWith('http')) return `${base}${suffix}`;
  return `${browserOrigin()}${base}${suffix}`.replace(/\/inference\/inference/, '/inference');
}

export function resolveSnapshotUrl(path) {
  if (!path) return null;
  if (path.startsWith('http')) return path;
  const p = path.startsWith('/') ? path : `/${path}`;
  if (p.startsWith('/inference/')) return `${browserOrigin()}${p}`;
  return resolveInferenceUrl(p);
}
