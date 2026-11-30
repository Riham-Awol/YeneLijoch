import { describe, it, expect, vi } from 'vitest';
import { apiClient, setAccessToken, getAccessToken, setSessionExpiredHandler, toApiError } from '../services/apiClient.js';

/** Fake axios adapter: routes requests to a handler and records them. */
function fakeAdapter(handler) {
  const calls = [];
  apiClient.defaults.adapter = async (config) => {
    calls.push({ url: config.url, auth: config.headers.Authorization });
    const { status, data } = await handler(config);
    if (status >= 400) {
      const err = new Error(`HTTP ${status}`);
      err.config = config;
      err.response = { status, data, config };
      throw err;
    }
    return { status, data, headers: {}, config, statusText: 'OK' };
  };
  return calls;
}

describe('apiClient', () => {
  it('sends the access token and the admin client header', async () => {
    setAccessToken('t1');
    const calls = fakeAdapter(async (c) => {
      expect(c.headers['X-Requested-With']).toBe('little-ethiopia-admin');
      expect(c.withCredentials).toBe(true);
      return { status: 200, data: {} };
    });
    await apiClient.get('/health');
    expect(calls[0].auth).toBe('Bearer t1');
  });

  it('refreshes an expired access token once and retries the request', async () => {
    setAccessToken('old');
    const calls = fakeAdapter(async (c) => {
      if (c.url === '/admin/auth/refresh') return { status: 200, data: { accessToken: 'new', admin: {} } };
      return c.headers.Authorization === 'Bearer new' ? { status: 200, data: { ok: true } } : { status: 401, data: { error: { code: 'TOKEN_EXPIRED' } } };
    });
    const res = await apiClient.get('/admin/users');
    expect(res.data.ok).toBe(true);
    expect(getAccessToken()).toBe('new');
    expect(calls.map((c) => c.url)).toEqual(['/admin/users', '/admin/auth/refresh', '/admin/users']);
  });

  it('ends the session when the refresh fails', async () => {
    setAccessToken('old');
    const expired = vi.fn();
    setSessionExpiredHandler(expired);
    fakeAdapter(async () => ({ status: 401, data: { error: { code: 'INVALID_REFRESH_TOKEN' } } }));
    await expect(apiClient.get('/admin/users')).rejects.toBeTruthy();
    expect(expired).toHaveBeenCalled();
    expect(getAccessToken()).toBeNull();
  });

  it('normalises errors', () => {
    expect(toApiError({ response: { status: 422, data: { error: { code: 'VALIDATION_ERROR', message: 'bad', details: [1] } } } })).toEqual({ status: 422, code: 'VALIDATION_ERROR', message: 'bad', details: [1] });
    expect(toApiError(new Error('x')).code).toBe('NETWORK_ERROR');
  });
});
