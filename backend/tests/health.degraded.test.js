import { describe, it, expect, vi } from 'vitest';

vi.mock('../src/lib/prisma.js', () => ({
  prisma: {},
  checkDatabase: async () => ({ status: 'down', latencyMs: 1 }),
}));

const { createApp } = await import('../src/app.js');
const request = (await import('supertest')).default;

describe('GET /api/v1/health when MySQL is down', () => {
  it('returns 503 degraded', async () => {
    const res = await request(createApp()).get('/api/v1/health');
    expect(res.status).toBe(503);
    expect(res.body.status).toBe('degraded');
    expect(res.body.checks.database.status).toBe('down');
  });
});
