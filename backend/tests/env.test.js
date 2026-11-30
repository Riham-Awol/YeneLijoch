import { describe, it, expect } from 'vitest';
import { loadEnv } from '../src/config/env.js';

const base = {
  DATABASE_URL: 'mysql://u:p@localhost:3306/db',
  JWT_ACCESS_SECRET: 'a'.repeat(40),
  JWT_ADMIN_ACCESS_SECRET: 'b'.repeat(40),
  TOKEN_HASH_SECRET: 'c'.repeat(40),
};

describe('environment validation', () => {
  it('loads values from the environment with defaults', () => {
    const env = loadEnv({ ...base, CORS_ORIGINS: 'http://a.test, http://b.test' });
    expect(env.PORT).toBe(4000);
    expect(env.CORS_ORIGINS).toEqual(['http://a.test', 'http://b.test']);
  });

  it('fails fast with a clear message when DATABASE_URL is missing or wrong', () => {
    expect(() => loadEnv({})).toThrow(/DATABASE_URL/);
    expect(() => loadEnv({ ...base, DATABASE_URL: 'postgres://x' })).toThrow(/mysql/);
  });

  it('requires strong, distinct token secrets', () => {
    expect(() => loadEnv({ ...base, JWT_ACCESS_SECRET: 'short' })).toThrow(/JWT_ACCESS_SECRET/);
    expect(() => loadEnv({ ...base, JWT_ADMIN_ACCESS_SECRET: base.JWT_ACCESS_SECRET })).toThrow(/different/);
  });

  it('requires SMTP in production', () => {
    expect(() => loadEnv({ ...base, NODE_ENV: 'production' })).toThrow(/SMTP_HOST/);
    const cloud = { MEDIA_DRIVER: 'cloudinary', CLOUDINARY_CLOUD_NAME: 'c', CLOUDINARY_API_KEY: 'k', CLOUDINARY_API_SECRET: 's' };
    expect(loadEnv({ ...base, ...cloud, NODE_ENV: 'production', SMTP_HOST: 'smtp.example.com' }).NODE_ENV).toBe('production');
  });

  it('requires Cloudinary for media in production, with all credentials', () => {
    expect(() => loadEnv({ ...base, NODE_ENV: 'production', SMTP_HOST: 'smtp.example.com' })).toThrow(/MEDIA_DRIVER/);
    expect(() => loadEnv({ ...base, MEDIA_DRIVER: 'cloudinary' })).toThrow(/CLOUDINARY/);
    expect(loadEnv(base).MEDIA_DRIVER).toBe('local');
  });

  it('the test run itself loaded .env.test', () => {
    expect(process.env.NODE_ENV).toBe('test');
    expect(process.env.DATABASE_URL).toMatch(/_test$/);
  });
});
