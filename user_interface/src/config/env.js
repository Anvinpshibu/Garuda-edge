/**
 * GARUDA EDGE — Vite env helpers (single import for API base URL)
 */
import { getApiBaseUrl, getInferenceBaseUrl, isProxyMode } from '../lib/edgeUrls';

export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL?.replace(/\/$/, '') || getApiBaseUrl();

export const INFERENCE_BASE_URL = getInferenceBaseUrl();
export const PROXY_MODE = isProxyMode();
