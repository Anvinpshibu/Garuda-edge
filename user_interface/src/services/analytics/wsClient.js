import { getStoredAccessToken } from '@/services/auth/authStorage';
import { WS_EVENTS } from '@/features/analytics/constants';
import { buildWsUrl, WS_PATHS } from '@/lib/edgeUrls';

function resolveWsUrl() {
  return buildWsUrl(WS_PATHS.analytics);
}

class AnalyticsWsClient {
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

  connect() {
    const token = getStoredAccessToken();
    if (!token) return;

    this.shouldReconnect = true;
    this.onStatusChange?.('connecting');
    this.ws = new WebSocket(`${resolveWsUrl()}?token=${encodeURIComponent(token)}`);

    this.ws.onopen = () => {
      this.reconnectAttempts = 0;
      this.onStatusChange?.('connected');
      this.heartbeatTimer = setInterval(() => this.send({ type: WS_EVENTS.PING }), 25000);
    };

    this.ws.onmessage = (e) => {
      try {
        const msg = JSON.parse(e.data);
        for (const h of this.handlers) h(msg);
      } catch {
        // ignore
      }
    };

    this.ws.onclose = () => {
      clearInterval(this.heartbeatTimer);
      if (this.shouldReconnect) {
        this.onStatusChange?.('disconnected');
        const delay = Math.min(2000 * 2 ** this.reconnectAttempts++, 30000);
        this.reconnectTimer = setTimeout(() => this.connect(), delay);
      }
    };
  }

  disconnect() {
    this.shouldReconnect = false;
    clearInterval(this.heartbeatTimer);
    clearTimeout(this.reconnectTimer);
    this.ws?.close();
    this.onStatusChange?.('disconnected');
  }

  send(data) {
    if (this.ws?.readyState === WebSocket.OPEN) this.ws.send(JSON.stringify(data));
  }

  subscribe(handler) {
    this.handlers.add(handler);
    return () => this.handlers.delete(handler);
  }
}

export const analyticsWsClient = new AnalyticsWsClient();
