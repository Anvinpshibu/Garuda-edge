import { getStoredAccessToken } from '@/services/auth/authStorage';
import { WS_EVENTS } from '@/features/monitoring/constants';
import { buildWsUrl, WS_PATHS } from '@/lib/edgeUrls';

const RECONNECT_BASE_MS = 2000;
const MAX_RECONNECT_MS = 30000;
const HEARTBEAT_MS = 25000;

function resolveWsUrl() {
  return buildWsUrl(WS_PATHS.monitoring);
}

class MonitoringWsClient {
  constructor() {
    this.ws = null;
    this.handlers = new Set();
    this.reconnectTimer = null;
    this.heartbeatTimer = null;
    this.reconnectAttempts = 0;
    this.shouldReconnect = false;
    this.onStatusChange = null;
  }

  setStatusHandler(fn) {
    this.onStatusChange = fn;
  }

  emitStatus(status, error = null) {
    this.onStatusChange?.(status, error);
  }

  connect() {
    const token = getStoredAccessToken();
    if (!token) {
      this.emitStatus('error', 'No access token');
      return;
    }

    this.shouldReconnect = true;
    this.emitStatus('connecting');

    const wsUrl = `${resolveWsUrl()}?token=${encodeURIComponent(token)}`;

    try {
      this.ws = new WebSocket(wsUrl);
    } catch (err) {
      this.emitStatus('error', err.message);
      this.scheduleReconnect();
      return;
    }

    this.ws.onopen = () => {
      this.reconnectAttempts = 0;
      this.emitStatus('connected');
      this.startHeartbeat();
    };

    this.ws.onmessage = (event) => {
      try {
        const msg = JSON.parse(event.data);
        for (const handler of this.handlers) {
          handler(msg);
        }
      } catch {
        // ignore
      }
    };

    this.ws.onerror = () => {
      this.emitStatus('error', 'WebSocket connection error');
    };

    this.ws.onclose = () => {
      this.stopHeartbeat();
      if (this.shouldReconnect) {
        this.emitStatus('disconnected');
        this.scheduleReconnect();
      }
    };
  }

  disconnect() {
    this.shouldReconnect = false;
    this.stopHeartbeat();
    clearTimeout(this.reconnectTimer);
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
    this.emitStatus('disconnected');
  }

  scheduleReconnect() {
    clearTimeout(this.reconnectTimer);
    const delay = Math.min(RECONNECT_BASE_MS * 2 ** this.reconnectAttempts, MAX_RECONNECT_MS);
    this.reconnectAttempts += 1;
    this.reconnectTimer = setTimeout(() => {
      if (this.shouldReconnect) this.connect();
    }, delay);
  }

  startHeartbeat() {
    this.stopHeartbeat();
    this.heartbeatTimer = setInterval(() => {
      this.send({ type: WS_EVENTS.PING });
    }, HEARTBEAT_MS);
  }

  stopHeartbeat() {
    clearInterval(this.heartbeatTimer);
  }

  send(data) {
    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(data));
    }
  }

  subscribe(handler) {
    this.handlers.add(handler);
    return () => this.handlers.delete(handler);
  }
}

export const monitoringWsClient = new MonitoringWsClient();
