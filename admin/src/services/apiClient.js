import axios from 'axios';
import { config } from '../config/env.js';

export const apiClient = axios.create({
  baseURL: config.apiBaseUrl,
  timeout: 15000,
  withCredentials: true,
  headers: { 'X-Requested-With': 'little-ethiopia-admin' },
});

/** Converts any Axios error into a friendly { status, code, message, details } object. */
export function toApiError(error) {
  if (error?.response) {
    const body = error.response.data?.error || {};
    return { status: error.response.status, code: body.code || 'HTTP_ERROR', message: body.message || `Request failed (${error.response.status})`, details: body.details };
  }
  if (error?.code === 'ECONNABORTED') return { status: 0, code: 'TIMEOUT', message: 'The server took too long to respond.' };
  return { status: 0, code: 'NETWORK_ERROR', message: 'Cannot reach the Little Ethiopia API. Is the backend running?' };
}
