import axios from 'axios';
import {
  clearAuthSession,
  getStoredAccessToken,
  persistAuthSession,
} from '../services/auth/authStorage';
import { getApiBaseUrl } from '../lib/edgeUrls';

const api = axios.create({
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

let isRefreshing = false;
let refreshQueue = [];

function processRefreshQueue(error, token = null) {
  refreshQueue.forEach(({ resolve, reject }) => {
    if (error) reject(error);
    else resolve(token);
  });
  refreshQueue = [];
}

function shouldSkipRefresh(config) {
  const url = config?.url || '';
  return url.includes('/auth/login') || url.includes('/auth/refresh');
}

function dispatchUnauthorized(reason = 'session_expired') {
  clearAuthSession();
  window.dispatchEvent(
    new CustomEvent('auth-unauthorized', {
      detail: { reason },
    })
  );
}

api.interceptors.request.use(
  (config) => {
    config.baseURL = getApiBaseUrl();
    const token = getStoredAccessToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    const status = error.response?.status;

    if (!originalRequest || shouldSkipRefresh(originalRequest)) {
      return Promise.reject(error);
    }

    if (status !== 401 || originalRequest._retry) {
      return Promise.reject(error);
    }

    if (isRefreshing) {
      return new Promise((resolve, reject) => {
        refreshQueue.push({
          resolve: (token) => {
            originalRequest.headers.Authorization = `Bearer ${token}`;
            resolve(api(originalRequest));
          },
          reject,
        });
      });
    }

    originalRequest._retry = true;
    isRefreshing = true;

    try {
      const refreshResponse = await api.post('/auth/refresh', {});

      const payload = refreshResponse.data?.data || refreshResponse.data;
      const accessToken = payload.access_token || payload.token;

      persistAuthSession({
        accessToken,
        user: payload.user,
        expiresIn: payload.expires_in,
      });

      processRefreshQueue(null, accessToken);
      originalRequest.headers.Authorization = `Bearer ${accessToken}`;

      return api(originalRequest);
    } catch (refreshError) {
      processRefreshQueue(refreshError, null);
      dispatchUnauthorized('refresh_failed');
      return Promise.reject(refreshError);
    } finally {
      isRefreshing = false;
    }
  }
);

export default api;
