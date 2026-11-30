import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import { prisma } from '../src/lib/prisma.js';
import { resetDb, createAdminUser, adminLogin, createTestApp } from './helpers.js';
import { seedLibrary } from '../prisma/seed-data/seedLibrary.js';

const app = createTestApp();
const api = () => request(app);
const L = '/api/v1/admin/library';

let sup, editor, reviewer, contentAdmin;
beforeEach(async () => {
  await resetDb();
  sup = await adminLogin(app, await createAdminUser({ role: 'SUPER_ADMIN' }));
  editor = await adminLogin(app, await createAdminUser({ role: 'STORY_EDITOR' }));
  reviewer = await adminLogin(app, await createAdminUser({ role: 'CULTURAL_REVIEWER' }));
  contentAdmin = await adminLogin(app, await createAdminUser({ role: 'CONTENT_ADMIN' }));
});

const tri = (en, am, om, extra = {}) => ({ en: { name: en, ...extra }, am: { name: am, ...extra }, om: { name: om, ...extra } });
const mkRegion = async (slug, names) => (await api().post(`${L}/regions`).set(sup.auth).send({ slug, translations: names })).body.item;
const mkCategory = async (slug, en) => (await api().post(`${L}/categories`).set(sup.auth).send({ slug, iconKey: 'music', colorHex: '#7B4FD6', sortOrder: 10, translations: { en: { name: en } } })).body.item;

describe('regions and locations', () => {
  it('stores names in all three languages and derives a slug from English', async () => {
    const res = await api().post(`${L}/regions`).set(sup.auth).send({ translations: tri('Oromia', 'ኦሮሚያ', 'Oromiyaa', { description: 'd' }) });
    expect(res.status).toBe(201);
    expect(res.body.item.slug).toBe('oromia');
    expect(res.body.item.translations).toMatchObject({ en: { name: 'Oromia' }, am: { name: 'ኦሮሚያ' }, om: { name: 'Oromiyaa' } });

    const upd = await api().patch(`${L}/regions/${res.body.item.id}`).set(sup.auth).send({ translations: { om: { name: 'Oromiyaa (haaraa)' }, am: null } });
    expect(upd.body.item.translations.om.name).toBe('Oromiyaa (haaraa)');
    expect(upd.body.item.translations.am).toBeNull();
    expect(upd.body.item.translations.en.name).toBe('Oromia');
  });

  it('validates input', async () => {
    expect((await api().post(`${L}/regions`).set(sup.auth).send({ translations: {} })).status).toBe(422);
    expect((await api().post(`${L}/regions`).set(sup.auth).send({ slug: 'Bad Slug', translations: { en: { name: 'X' } } })).status).toBe(422);
    await mkRegion('amhara', tri('Amhara', 'አማራ', 'Amaaraa'));
    expect((await api().post(`${L}/regions`).set(sup.auth).send({ slug: 'amhara', translations: { en: { name: 'Again' } } })).status).toBe(409);
  });

  it('requires a valid region for a location and filters by region and kind', async () => {
    const oromia = await mkRegion('oromia', tri('Oromia', 'ኦሮሚያ', 'Oromiyaa'));
    const sidama = await mkRegion('sidama', tri('Sidama', 'ሲዳማ', 'Sidaamaa'));
    expect((await api().post(`${L}/locations`).set(sup.auth).send({ regionId: '00000000-0000-4000-8000-000000000000', kind: 'CITY', translations: { en: { name: 'Nowhere' } } })).status).toBe(422);
    const adama = await api().post(`${L}/locations`).set(sup.auth).send({ regionId: oromia.id, kind: 'CITY', latitude: 8.54, longitude: 39.27, translations: tri('Adama', 'አዳማ', 'Adaamaa') });
    expect(adama.status).toBe(201);
    expect(adama.body.item).toMatchObject({ slug: 'adama', kind: 'CITY', latitude: 8.54, region: { slug: 'oromia' } });
    await api().post(`${L}/locations`).set(sup.auth).send({ regionId: sidama.id, kind: 'CITY', translations: { en: { name: 'Hawassa' } } });
    await api().post(`${L}/locations`).set(sup.auth).send({ regionId: sidama.id, kind: 'LANDMARK', translations: { en: { name: 'Lake Hawassa' } } });

    expect((await api().get(`${L}/locations?regionId=${sidama.id}`).set(sup.auth)).body.total).toBe(2);
    expect((await api().get(`${L}/locations?regionId=${sidama.id}&kind=LANDMARK`).set(sup.auth)).body.items[0].translations.en.name).toBe('Lake Hawassa');
    expect((await api().get(`${L}/locations?q=አዳማ`).set(sup.auth)).body.items.map((l) => l.slug)).toEqual(['adama']);
  });
});

describe('categories', () => {
  it('seeds the 14 initial categories in three languages, in order', async () => {
    await seedLibrary(prisma, { withSamples: false });
    const res = await api().get(`${L}/categories?pageSize=50`).set(sup.auth);
    expect(res.body.total).toBe(14);
    expect(res.body.items[0].translations.en.name).toBe('Introduction');
    expect(res.body.items[13].translations.en.name).toBe('Cultural values and practices');
    expect(res.body.items.every((c) => c.translations.en && c.translations.am && c.translations.om)).toBe(true);
  });

  it('can be created, renamed, reordered, archived, restored, searched and paginated', async () => {
    for (let i = 0; i < 5; i++) await mkCategory(`cat-${i}`, `Category ${i}`);
    const page1 = await api().get(`${L}/categories?pageSize=2&page=1`).set(contentAdmin.auth);
    expect(page1.body).toMatchObject({ total: 5, totalPages: 3, page: 1 });
    expect(page1.body.items).toHaveLength(2);

    const c = page1.body.items[0];
    const upd = await api().patch(`${L}/categories/${c.id}`).set(contentAdmin.auth).send({ sortOrder: 99, colorHex: '#000000', translations: { am: { name: 'ሙዚቃ' } } });
    expect(upd.body.item).toMatchObject({ sortOrder: 99, colorHex: '#000000' });
    expect((await api().patch(`${L}/categories/${c.id}`).set(contentAdmin.auth).send({ colorHex: 'red' })).status).toBe(422);

    expect((await api().post(`${L}/categories/${c.id}/archive`).set(contentAdmin.auth)).body.item.archivedAt).toBeTruthy();
    expect((await api().get(`${L}/categories`).set(contentAdmin.auth)).body.total).toBe(4);
    expect((await api().get(`${L}/categories?includeArchived=true`).set(contentAdmin.auth)).body.total).toBe(5);
    await api().post(`${L}/categories/${c.id}/restore`).set(contentAdmin.auth);
    expect((await api().get(`${L}/categories?q=ሙዚቃ`).set(contentAdmin.auth)).body.items.map((x) => x.id)).toEqual([c.id]);
  });

  it('only content managers can change categories', async () => {
    expect((await api().post(`${L}/categories`).set(editor.auth).send({ iconKey: 'x', colorHex: '#000000', translations: { en: { name: 'No' } } })).status).toBe(403);
    expect((await api().get(`${L}/categories`).set(editor.auth)).status).toBe(200);
  });
});

describe('communities and geography', () => {
  it('links a community to several regions and locations, and to categories', async () => {
    const oromia = await mkRegion('oromia', tri('Oromia', 'ኦሮሚያ', 'Oromiyaa'));
    const addis = await mkRegion('addis-ababa', tri('Addis Ababa', 'አዲስ አበባ', 'Finfinnee'));
    const adama = (await api().post(`${L}/locations`).set(sup.auth).send({ regionId: oromia.id, kind: 'CITY', translations: { en: { name: 'Adama' } } })).body.item;
    const music = await mkCategory('music', 'Music');

    const res = await api().post(`${L}/communities`).set(sup.auth).send({
      translations: { en: { name: 'Oromo', alternativeNames: 'Oromoo' }, am: { name: 'ኦሮሞ' }, om: { name: 'Oromoo' } },
      locations: [{ regionId: oromia.id, locationId: adama.id }, { regionId: addis.id, note: 'Many families live in the capital' }],
      categoryIds: [music.id],
    });
    expect(res.status).toBe(201);
    const c = res.body.item;
    expect(c.slug).toBe('oromo');
    expect(c.locations.map((l) => l.region.slug).sort()).toEqual(['addis-ababa', 'oromia']);
    expect(c.locations.find((l) => l.location)?.location.slug).toBe('adama');
    expect(c.categories.map((x) => x.slug)).toEqual(['music']);

    // filters
    expect((await api().get(`${L}/communities?regionId=${addis.id}`).set(sup.auth)).body.total).toBe(1);
    expect((await api().get(`${L}/communities?locationId=${adama.id}`).set(sup.auth)).body.total).toBe(1);
    expect((await api().get(`${L}/communities?categoryId=${music.id}`).set(sup.auth)).body.total).toBe(1);
    expect((await api().get(`${L}/communities?q=Oromoo`).set(sup.auth)).body.total).toBe(1);

    // replacing links
    const upd = await api().patch(`${L}/communities/${c.id}`).set(sup.auth).send({ locations: [{ regionId: addis.id }], categoryIds: [] });
    expect(upd.body.item.locations).toHaveLength(1);
    expect(upd.body.item.categories).toHaveLength(0);
  });

  it('rejects a location that is not inside the chosen region, and duplicates', async () => {
    const oromia = await mkRegion('oromia', tri('Oromia', 'ኦሮሚያ', 'Oromiyaa'));
    const sidama = await mkRegion('sidama', tri('Sidama', 'ሲዳማ', 'Sidaamaa'));
    const hawassa = (await api().post(`${L}/locations`).set(sup.auth).send({ regionId: sidama.id, kind: 'CITY', translations: { en: { name: 'Hawassa' } } })).body.item;
    const bad = await api().post(`${L}/communities`).set(sup.auth).send({ translations: { en: { name: 'X' } }, locations: [{ regionId: oromia.id, locationId: hawassa.id }] });
    expect(bad.status).toBe(422);
    expect(bad.body.error.details[0].message).toMatch(/different region/);
    const dup = await api().post(`${L}/communities`).set(sup.auth).send({ translations: { en: { name: 'Y' } }, locations: [{ regionId: oromia.id }, { regionId: oromia.id }] });
    expect(dup.status).toBe(422);
  });
});

describe('editorial workflow and publishing permissions', () => {
  async function setup() {
    const cat = await mkCategory('language', 'Language');
    const community = (await api().post(`${L}/communities`).set(sup.auth).send({ translations: { en: { name: 'Sidama' } } })).body.item;
    const source = (await api().post(`${L}/sources`).set(editor.auth).send({ title: 'A reviewed book', author: 'A. Author', sourceType: 'BOOK', publishedYear: 2010 })).body.item;
    return { cat, community, source };
  }

  it('moves a fact through draft → review → approved → published with the right roles', async () => {
    const { cat, community, source } = await setup();
    const created = await api().post(`${L}/facts`).set(editor.auth).send({
      communityId: community.id, categoryId: cat.id, minAge: 4, maxAge: 9,
      translations: { en: { title: 'Hello', body: 'Body' }, am: { title: 'ሰላም', body: 'ጽሑፍ' }, om: { title: 'Akkam', body: 'Barreeffama' } },
    });
    expect(created.status).toBe(201);
    const id = created.body.item.id;
    expect(created.body.item).toMatchObject({ status: 'DRAFT', languages: ['en', 'am', 'om'] });

    // cannot submit without a reference
    const noSource = await api().post(`${L}/facts/${id}/submit`).set(editor.auth);
    expect(noSource.status).toBe(422);
    expect(noSource.body.error.code).toBe('CONTENT_INCOMPLETE');
    await api().patch(`${L}/facts/${id}`).set(editor.auth).send({ sources: [{ sourceId: source.id, citation: 'p. 12' }] });
    expect((await api().post(`${L}/facts/${id}/submit`).set(editor.auth)).body.item.status).toBe('IN_REVIEW');

    // editors cannot approve; reviewers cannot publish
    expect((await api().post(`${L}/facts/${id}/approve`).set(editor.auth)).status).toBe(403);
    expect((await api().post(`${L}/facts/${id}/publish`).set(contentAdmin.auth)).status).toBe(409); // not approved yet
    expect((await api().post(`${L}/facts/${id}/reject`).set(reviewer.auth).send({})).status).toBe(422); // notes required
    expect((await api().post(`${L}/facts/${id}/approve`).set(reviewer.auth).send({ notes: 'Checked' })).body.item.status).toBe('APPROVED');
    expect((await api().post(`${L}/facts/${id}/publish`).set(reviewer.auth)).status).toBe(403);
    const pub = await api().post(`${L}/facts/${id}/publish`).set(contentAdmin.auth);
    expect(pub.body.item.status).toBe('PUBLISHED');
    expect(pub.body.item.publishedAt).toBeTruthy();

    // editing published content sends it back to draft
    const edited = await api().patch(`${L}/facts/${id}`).set(editor.auth).send({ translations: { en: { title: 'Hello!', body: 'Changed' } } });
    expect(edited.body.item.status).toBe('DRAFT');
    expect(edited.body.item.publishedAt).toBeNull();
  });

  it('blocks self-approval (except Super Administrator) and supports reject with notes', async () => {
    const { cat, source } = await setup();
    const reviewerFact = await api().post(`${L}/facts`).set(contentAdmin.auth).send({ categoryId: cat.id, translations: { en: { title: 'T', body: 'B' } }, sources: [{ sourceId: source.id }] });
    const id = reviewerFact.body.item.id;
    await api().post(`${L}/facts/${id}/submit`).set(contentAdmin.auth);
    // content admin has no review permission; reviewer rejects
    const rej = await api().post(`${L}/facts/${id}/reject`).set(reviewer.auth).send({ notes: 'Please cite page numbers' });
    expect(rej.body.item).toMatchObject({ status: 'DRAFT', reviewNotes: 'Please cite page numbers' });

    // A reviewer who submits their own work cannot approve it… (simulate by making the reviewer the creator)
    await prisma.culturalFact.update({ where: { id }, data: { createdById: reviewer.admin.id } });
    await api().post(`${L}/facts/${id}/submit`).set(contentAdmin.auth);
    const self = await api().post(`${L}/facts/${id}/approve`).set(reviewer.auth);
    expect(self.status).toBe(403);
    expect(self.body.error.code).toBe('SELF_REVIEW');
    // …but a Super Administrator may (small teams)
    await prisma.culturalFact.update({ where: { id }, data: { createdById: sup.admin.id } });
    expect((await api().post(`${L}/facts/${id}/approve`).set(sup.auth)).status).toBe(200);
  });

  it('manages community profiles: one per community, placeholder needs no reference', async () => {
    const { community } = await setup();
    const p = await api().post(`${L}/profiles`).set(editor.auth).send({ communityId: community.id, isPlaceholder: true, translations: { en: { overview: 'Coming soon' }, am: { overview: 'በቅርቡ' }, om: { overview: 'Dhiyootti' } } });
    expect(p.status).toBe(201);
    expect((await api().post(`${L}/profiles`).set(editor.auth).send({ communityId: community.id, translations: { en: { overview: 'Again' } } })).status).toBe(409);
    expect((await api().post(`${L}/profiles/${p.body.item.id}/submit`).set(editor.auth)).body.item.status).toBe('IN_REVIEW');

    // a non-placeholder profile must cite a reference
    await api().post(`${L}/profiles/${p.body.item.id}/reject`).set(reviewer.auth).send({ notes: 'Write the real profile' });
    await api().patch(`${L}/profiles/${p.body.item.id}`).set(editor.auth).send({ isPlaceholder: false });
    expect((await api().post(`${L}/profiles/${p.body.item.id}/submit`).set(editor.auth)).status).toBe(422);

    const list = await api().get(`${L}/profiles?status=DRAFT&q=Sidama`).set(reviewer.auth);
    expect(list.body.total).toBe(1);
  });

  it('archives and restores editorial content', async () => {
    const { cat } = await setup();
    const f = (await api().post(`${L}/facts`).set(editor.auth).send({ categoryId: cat.id, translations: { en: { title: 'T', body: 'B' } } })).body.item;
    expect((await api().post(`${L}/facts/${f.id}/archive`).set(editor.auth)).status).toBe(403);
    expect((await api().post(`${L}/facts/${f.id}/archive`).set(contentAdmin.auth)).body.item.status).toBe('ARCHIVED');
    expect((await api().patch(`${L}/facts/${f.id}`).set(editor.auth).send({ minAge: 5 })).status).toBe(409);
    expect((await api().get(`${L}/facts`).set(editor.auth)).body.total).toBe(0);
    expect((await api().get(`${L}/facts?status=ARCHIVED`).set(editor.auth)).body.total).toBe(1);
    expect((await api().post(`${L}/facts/${f.id}/restore`).set(editor.auth)).body.item.status).toBe('DRAFT');
  });

  it('validates references', async () => {
    expect((await api().post(`${L}/sources`).set(editor.auth).send({ title: 'X', url: 'not a url' })).status).toBe(422);
    const s = await api().post(`${L}/sources`).set(editor.auth).send({ title: 'UNESCO page', url: 'https://whc.unesco.org/en/list/18', sourceType: 'WEBSITE', accessedAt: '2026-11-01' });
    expect(s.body.item).toMatchObject({ accessedAt: '2026-11-01', usage: { facts: 0, profiles: 0 } });
    expect((await api().get(`${L}/sources?q=unesco&sourceType=WEBSITE`).set(editor.auth)).body.total).toBe(1);
  });

  it('parent tokens cannot reach the admin library', async () => {
    const { registerParent } = await import('./helpers.js');
    const parent = await registerParent(app);
    expect((await api().get(`${L}/communities`).set(parent.auth)).status).toBe(401);
  });
});
