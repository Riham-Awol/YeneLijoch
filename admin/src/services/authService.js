import { apiClient, refreshSession, setAccessToken } from './apiClient.js';

export async function login({ email, password }) {
  const res = await apiClient.post('/admin/auth/login', { email, password }, { _skipAuthRetry: true });
  setAccessToken(res.data.accessToken);
  return res.data.admin;
}

/** Restores a session from the httpOnly refresh cookie (e.g. after a page reload). */
export async function restoreSession() {
  const data = await refreshSession();
  return data.admin;
}

export async function logout() {
  try {
    await apiClient.post('/admin/auth/logout', null, { _skipAuthRetry: true });
  } finally {
    setAccessToken(null);
  }
}
