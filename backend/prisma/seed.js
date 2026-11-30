/* Idempotent seed. Safe to run many times. Never seeds user accounts or passwords. */
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  await prisma.appSetting.upsert({
    where: { key: 'seed.lastRunAt' },
    update: { value: new Date().toISOString() },
    create: { key: 'seed.lastRunAt', value: new Date().toISOString() },
  });
  await prisma.appSetting.upsert({
    where: { key: 'content.supportedLanguages' },
    update: { value: JSON.stringify(['en', 'am', 'om']) },
    create: { key: 'content.supportedLanguages', value: JSON.stringify(['en', 'am', 'om']) },
  });
  console.log('Seed complete.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
