import { execSync } from 'node:child_process';
import { config as loadDotenv } from 'dotenv';

/* Apply all migrations to the TEST database before the suite runs. */
export default function setup() {
  const parsed = loadDotenv({ path: '.env.test', processEnv: {}, quiet: true }).parsed || {};
  const url = process.env.TEST_DATABASE_URL || parsed.DATABASE_URL;
  if (!url || !/_test\b/.test(url)) {
    throw new Error('Refusing to run tests: DATABASE_URL in .env.test must point to a database whose name ends in "_test".');
  }
  execSync('npx prisma migrate deploy', { stdio: 'ignore', env: { ...process.env, DATABASE_URL: url } });
}
