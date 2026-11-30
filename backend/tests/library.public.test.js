import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import { prisma } from '../src/lib/prisma.js';
import { resetDb, registerParent, createTestApp } from './helpers.js';
import { seedLibrary } from '../prisma/seed-data/seedLibrary.js';

const app = createTestApp();
const api = () => request(app);
let parent;

beforeEach(async () => {
  await resetDb();
  await seedLibrary(prisma, { withSamples: true });
  parent = await registerParent(app);
});

const get = (path) => api().get(`/api/v1/library${path}`).set(parent.auth);

describe('child-facing cultural library', () => {
  it('requires a signed-in parent', async () => {
    expect((await api().get('/api/v1/library/explore')).status).toBe(401);
  });

  it('explore returns the five communities, 14 categories and regions in the requested language', async () => {
    const en = await get('/explore');
    expect(en.body.communities.map((c) => c.slug)).toEqual(['oromo', 'amhara', 'tigrayan', 'somali', 'sidama']);
    expect(en.body.categories).toHaveLength(14);
    expect(en.body.regions.length).toBeGreaterThanOrEqual(5);

    const am = await get('/explore?lang=am');
    expect(am.body.communities[0]).toMatchObject({ name: 'ኦሮሞ', language: 'am', isFallback: false, isPlaceholder: true, isSample: true });
    expect(am.body.categories[0].name).toBe('መግቢያ');
    const om = await get('/explore?lang=om');
    expect(om.body.communities.find((c) => c.slug === 'amhara').name).toBe('Amaaraa');
    expect(om.body.categories.find((c) => c.slug === 'language-and-greetings')).toMatchObject({ name: 'Afaan fi Nagaa Gaafachuu', factCount: 4 });
  });

  it('community detail shows regions with locations, categories, published facts and related communities', async () => {
    const res = await get('/communities/oromo?lang=om');
    expect(res.status).toBe(200);
    const c = res.body.community;
    expect(c.name).toBe('Oromoo');
    expect(c.overview).toMatch(/qophaa'aa jira/);
    expect(c.regions.map((r) => r.slug)).toEqual(['oromia', 'addis-ababa', 'dire-dawa']); // editor's order, main region first
    expect(c.regions.find((r) => r.slug === 'oromia').locations[0].name).toBe('Adaamaa');
    // only the 2 published sample facts, never the draft "needs reference" fact
    expect(res.body.facts.map((f) => f.title).sort()).toEqual(['Afaan Oromoo barreessuu', 'Sirna Gadaa']);
    expect(res.body.facts.every((f) => f.isSample && f.sources.length === 1)).toBe(true);
    expect(res.body.related.map((r) => r.slug)).toContain('amhara'); // shares Addis Ababa and categories
    expect((await get('/communities/does-not-exist')).status).toBe(404);
  });

  it('hides unpublished profiles, archived communities and unpublished facts', async () => {
    const sidama = await prisma.culturalCommunity.findUnique({ where: { slug: 'sidama' } });
    await prisma.communityProfile.update({ where: { communityId: sidama.id }, data: { status: 'IN_REVIEW' } });
    const somali = await prisma.culturalCommunity.findUnique({ where: { slug: 'somali' } });
    await prisma.culturalCommunity.update({ where: { id: somali.id }, data: { archivedAt: new Date() } });

    const slugs = (await get('/explore')).body.communities.map((c) => c.slug);
    expect(slugs).not.toContain('sidama');
    expect(slugs).not.toContain('somali');
    expect((await get('/communities/sidama')).status).toBe(404);
    // facts of hidden communities disappear too
    const facts = (await get('/facts?pageSize=100')).body.items.map((f) => f.community?.slug);
    expect(facts).not.toContain('sidama');
    expect(facts).not.toContain('somali');
    // drafts are never shown
    expect((await get('/search?q=NEEDS')).body.facts).toHaveLength(0);
  });

  it('filters facts by age, community and category', async () => {
    const all = (await get('/facts?pageSize=100')).body;
    expect(all.total).toBe(8);
    const age4 = (await get('/facts?pageSize=100&age=4')).body; // Gadaa and Aksum are for 6+
    expect(age4.total).toBe(6);
    const lang = await prisma.culturalCategory.findUnique({ where: { slug: 'language-and-greetings' } });
    const amhara = await prisma.culturalCommunity.findUnique({ where: { slug: 'amhara' } });
    const filtered = (await get(`/facts?categoryId=${lang.id}&communityId=${amhara.id}&lang=am`)).body;
    expect(filtered.items.map((f) => f.title)).toEqual(['አማርኛን መጻፍ']);
  });

  it('lists communities with search, region filter and pagination', async () => {
    const sidamaRegion = await prisma.region.findUnique({ where: { slug: 'sidama' } });
    expect((await get(`/communities?regionId=${sidamaRegion.id}`)).body.items.map((c) => c.slug)).toEqual(['sidama']);
    expect((await get('/communities?q=ሶማሌ')).body.items.map((c) => c.slug)).toEqual(['somali']);
    const p = (await get('/communities?pageSize=2&page=3')).body;
    expect(p).toMatchObject({ total: 5, totalPages: 3 });
    expect(p.items).toHaveLength(1);
  });

  it('category page lists its facts and communities', async () => {
    const res = await get('/categories/festivals-and-celebrations?lang=en');
    expect(res.body.category.name).toBe('Festivals and celebrations');
    expect(res.body.facts.map((f) => f.title)).toEqual(['Fichee-Chambalaalla']);
    expect(res.body.communities.map((c) => c.slug).sort()).toEqual(['oromo', 'sidama', 'tigrayan']);
  });

  it('searches across communities, facts and categories in every language', async () => {
    expect((await get('/search?q=Gadaa')).body.facts[0].title).toBe('The Gadaa system');
    expect((await get('/search?q=ገዳ&lang=am')).body.facts[0].title).toBe('የገዳ ሥርዓት');
    expect((await get('/search?q=Shubbisa&lang=om')).body.categories[0].slug).toBe('dance');
    expect((await get('/search?q=')).status).toBe(422);
  });

  it('falls back to English when a translation is missing', async () => {
    const fact = await prisma.factTranslation.findFirst({ where: { title: 'Writing Somali' } });
    await prisma.factTranslation.deleteMany({ where: { factId: fact.factId, language: 'om' } });
    const res = (await get('/search?q=Somali&lang=om')).body.facts.find((f) => f.title === 'Writing Somali');
    expect(res).toMatchObject({ language: 'en', isFallback: true });
  });
});
