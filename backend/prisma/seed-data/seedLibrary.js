import { CATEGORIES, REGIONS, LOCATIONS, COMMUNITIES, PLACEHOLDER_OVERVIEW, SOURCES, SAMPLE_FACTS, DRAFT_FACTS } from './library.js';

const LANGS = ['en', 'am', 'om'];

async function upsertTranslations(prisma, model, parentKey, parentId, perLang) {
  for (const language of LANGS) {
    if (!perLang[language]) continue;
    await prisma[model].upsert({
      where: { [`${parentKey}_language`]: { [parentKey]: parentId, language } },
      create: { [parentKey]: parentId, language, ...perLang[language] },
      update: perLang[language],
    });
  }
}
const names = (t) => Object.fromEntries(LANGS.map((l) => [l, { name: t[l] }]));

/** Idempotent: safe to run repeatedly. `withSamples` publishes sample facts (never in production). */
export async function seedLibrary(prisma, { withSamples }) {
  const cat = {};
  for (const [i, [slug, iconKey, colorHex, label]] of CATEGORIES.entries()) {
    const row = await prisma.culturalCategory.upsert({ where: { slug }, create: { slug, iconKey, colorHex, sortOrder: (i + 1) * 10 }, update: {} });
    await upsertTranslations(prisma, 'categoryTranslation', 'categoryId', row.id, names(label));
    cat[slug] = row.id;
  }

  const region = {};
  for (const [slug, label] of REGIONS) {
    const row = await prisma.region.upsert({ where: { slug }, create: { slug }, update: {} });
    await upsertTranslations(prisma, 'regionTranslation', 'regionId', row.id, names(label));
    region[slug] = row.id;
  }

  const location = {};
  for (const [slug, regionSlug, kind, label] of LOCATIONS) {
    const row = await prisma.geographicLocation.upsert({ where: { slug }, create: { slug, kind, regionId: region[regionSlug] }, update: {} });
    await upsertTranslations(prisma, 'locationTranslation', 'locationId', row.id, names(label));
    location[slug] = row.id;
  }

  const community = {};
  for (const c of COMMUNITIES) {
    const row = await prisma.culturalCommunity.upsert({ where: { slug: c.slug }, create: { slug: c.slug, sortOrder: c.sortOrder }, update: {} });
    await upsertTranslations(prisma, 'communityTranslation', 'communityId', row.id, names(c.names));
    if (!(await prisma.communityLocation.count({ where: { communityId: row.id } }))) {
      await prisma.communityLocation.createMany({ data: c.places.map(([r, l], position) => ({ communityId: row.id, regionId: region[r], locationId: l ? location[l] : null, position })) });
    }
    await prisma.communityCategory.createMany({ data: c.categories.map((s) => ({ communityId: row.id, categoryId: cat[s] })), skipDuplicates: true });

    // Placeholder profile: published so children see the community exists, but makes no claims.
    const existing = await prisma.communityProfile.findUnique({ where: { communityId: row.id } });
    if (!existing) {
      const profile = await prisma.communityProfile.create({
        data: { communityId: row.id, isPlaceholder: true, isSample: true, status: 'PUBLISHED', publishedAt: new Date(), reviewNotes: 'Seeded placeholder: replace with reviewed content.' },
      });
      await upsertTranslations(prisma, 'communityProfileTranslation', 'profileId', profile.id, Object.fromEntries(LANGS.map((l) => [l, { overview: PLACEHOLDER_OVERVIEW[l] }])));
    }
    community[c.slug] = row.id;
  }

  const source = {};
  for (const { key, ...s } of SOURCES) {
    const found = await prisma.culturalSource.findFirst({ where: { url: s.url } });
    source[key] = (found || (await prisma.culturalSource.create({ data: s }))).id;
  }

  const factExists = async (communityId, title) => prisma.factTranslation.findFirst({ where: { language: 'en', title, fact: { communityId } } });

  for (const f of SAMPLE_FACTS) {
    if (await factExists(community[f.community], f.text.en[0])) continue;
    const fact = await prisma.culturalFact.create({
      data: {
        communityId: community[f.community],
        categoryId: cat[f.category],
        isSample: true,
        minAge: f.minAge ?? 3,
        maxAge: 10,
        status: withSamples ? 'PUBLISHED' : 'DRAFT',
        publishedAt: withSamples ? new Date() : null,
        reviewNotes: 'Seeded sample: awaiting cultural and language review.',
        sources: { create: [{ sourceId: source[f.source] }] },
      },
    });
    await upsertTranslations(prisma, 'factTranslation', 'factId', fact.id, Object.fromEntries(LANGS.map((l) => [l, { title: f.text[l][0], body: f.text[l][1], status: withSamples ? 'APPROVED' : 'DRAFT', reviewNotes: 'Seeded sample translation: needs a real Language Reviewer.' }])));
  }

  for (const f of DRAFT_FACTS) {
    if (await factExists(community[f.community], f.title)) continue;
    const fact = await prisma.culturalFact.create({
      data: { communityId: community[f.community], categoryId: cat[f.category], isSample: true, status: 'DRAFT', reviewNotes: 'Needs a verified reference before it can be submitted.' },
    });
    await upsertTranslations(prisma, 'factTranslation', 'factId', fact.id, { en: { title: f.title, body: f.body } });
  }

  return { categories: Object.keys(cat).length, regions: Object.keys(region).length, locations: Object.keys(location).length, communities: Object.keys(community).length };
}
