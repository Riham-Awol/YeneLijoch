import { describe, it, expect } from 'vitest';
import { loadEnv } from '../src/config/env.js';

describe('environment validation', () => {
  it('loads values from the environment with defaults', () => {
    const env = loadEnv({ DATABASE_URL: 'mysql://u:p@localhost:3306/db', CORS_ORIGINS: 'http://a.test, http://b.test' });
    expect(env.PORT).toBe(4000);
    expect(env.CORS_ORIGINS).toEqual(['http://a.test', 'http://b.test']);
  });

  it('fails fast with a clear message when DATABASE_URL is missing or wrong', () => {
    expect(() => loadEnv({})).toThrow(/DATABASE_URL/);
    expect(() => loadEnv({ DATABASE_URL: 'postgres://x' })).toThrow(/mysql/);
  });

  it('the test run itself loaded .env.test', () => {
    expect(process.env.NODE_ENV).toBe('test');
    expect(process.env.DATABASE_URL).toMatch(/_test$/);
  });
});
