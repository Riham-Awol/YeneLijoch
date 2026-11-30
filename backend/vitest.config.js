import { defineConfig } from 'vitest/config';
import { config as loadDotenv } from 'dotenv';
import { existsSync } from 'node:fs';

const testEnv = existsSync('.env.test') ? loadDotenv({ path: '.env.test', processEnv: {}, quiet: true }).parsed : {};

export default defineConfig({
  test: {
    env: { ...testEnv, NODE_ENV: 'test' },
    globalSetup: ['tests/globalSetup.js'],
    fileParallelism: false, // tests share one MySQL test database
    testTimeout: 20000,
    hookTimeout: 60000,
  },
});
