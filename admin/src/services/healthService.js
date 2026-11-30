import { apiClient } from './apiClient.js';

/** GET /health. A 503 still carries a useful body, so treat it as data. */
export async function getHealth() {
  const res = await apiClient.get('/health', { validateStatus: (s) => s === 200 || s === 503 });
  return res.data;
}
