/* Idempotent seed. Safe to run many times. Never seeds user accounts or passwords. */
import { PrismaClient } from '@prisma/client';
import { seedLibrary } from './seed-data/seedLibrary.js';
import { seedStories } from './seed-data/seedStories.js';
import { seedActivities } from './seed-data/seedActivities.js';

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
  // Sample content is never published in production.
  const withSamples = process.env.NODE_ENV !== 'production' && process.env.SEED_SAMPLE_CONTENT !== 'false';
  const lib = await seedLibrary(prisma, { withSamples });
  console.log(`Library: ${lib.categories} categories, ${lib.regions} regions, ${lib.locations} locations, ${lib.communities} communities (samples ${withSamples ? 'published' : 'kept as drafts'}).`);
  const stories = await seedStories(prisma, { withSamples });
  console.log(`Stories: ${stories} sample stories created.`);
  const acts = await seedActivities(prisma, { withSamples });
  console.log(`Activities: ${acts.words} words, ${acts.quizzes} quizzes, ${acts.games} games created.`);
  console.log('Seed complete.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
