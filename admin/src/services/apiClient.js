import axios from 'axios';
import { config } from '../config/env.js';

/*
 * Admin access tokens live only in memory (never localStorage), so an XSS bug cannot read a long-lived token.
 * The refresh token is an httpOnly cookie that JavaScript cannot see; the API rotates it on every refresh.
 */
let accessToken = null;
export const setAccessToken = (t) => { accessToken = t; };
export const getAccessToken = () => accessToken;

let onSessionExpired = () => {};
export const setSessionExpiredHandler = (fn) => { onSessionExpired = fn; };

export const apiClient = axios.create({
  baseURL: config.apiBaseUrl,
  timeout: 15000,
  withCredentials: true,
  headers: { 'X-Requested-With': 'little-ethiopia-admin' },
});

apiClient.interceptors.request.use((req) => {
  if (accessToken && !req.headers.Authorization) req.headers.Authorization = `Bearer ${accessToken}`;
  return req;
});

/** Single-flight refresh: concurrent 401s share one refresh call. */
let refreshing = null;
export function refreshSession() {
  refreshing ??= apiClient
    .post('/admin/auth/refresh', null, { _skipAuthRetry: true })
    .then((res) => {
      setAccessToken(res.data.accessToken);
      return res.data;
    })
    .finally(() => { refreshing = null; });
  return refreshing;
}

apiClient.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config;
    const status = error.response?.status;
    if (status === 401 && original && !original._skipAuthRetry && !original._retried && accessToken) {
      original._retried = true;
      try {
        await refreshSession();
        original.headers.Authorization = `Bearer ${getAccessToken()}`;
        return apiClient(original);
      } catch {
        setAccessToken(null);
        onSessionExpired();
      }
    }
    return Promise.reject(error);
  },
);

/** Converts any Axios error into a friendly { status, code, message, details } object. */
export function toApiError(error) {
  if (error?.response) {
    const body = error.response.data?.error || {};
    return { status: error.response.status, code: body.code || 'HTTP_ERROR', message: body.message || `Request failed (${error.response.status})`, details: body.details };
  }
  if (error?.code === 'ECONNABORTED') return { status: 0, code: 'TIMEOUT', message: 'The server took too long to respond.' };
  return { status: 0, code: 'NETWORK_ERROR', message: 'Cannot reach the Little Ethiopia API. Is the backend running?' };
}
