import { PERMISSIONS as P, pickText } from '../auth/permissions.js';
import { ResourceListPage } from './ResourceListPage.jsx';
import { ContentStatusBadge, LanguageDots, Tag } from '../components/data/ContentStatusBadge.jsx';
import { useOptions } from './useLookups.js';
import { LOCATION_KINDS, SOURCE_TYPES, STATUS_OPTIONS } from './constants.js';

const archivedTag = (r) => (r.archivedAt ? <Tag tone="archived">Archived</Tag> : null);
const nameCol = (field = 'name') => ({
  key: 'name',
  header: 'Name',
  render: (r) => (
    <div>
      <div className="font-bold">{pickText(r.translations, field)} {archivedTag(r)}</div>
      <div className="text-xs text-ink-muted">{r.translations?.am?.[field] || ''}{r.translations?.om?.[field] ? ` · ${r.translations.om[field]}` : ''}</div>
    </div>
  ),
});
const langCol = (field = 'name') => ({ key: 'langs', header: 'Languages', render: (r) => <LanguageDots translations={r.translations} field={field} /> });

export function RegionsList() {
  return (
    <ResourceListPage
      resource="regions" basePath="/library/regions" title="Regions" description="Administrative regions. Communities can be linked to several of them."
      writePermission={P.CONTENT_MANAGE}
      columns={[nameCol(), langCol(), { key: 'slug', header: 'Slug', render: (r) => r.slug }, { key: 'n', header: 'Places · Communities', render: (r) => `${r.locationCount} · ${r.communityCount}` }]}
    />
  );
}

export function LocationsList() {
  const regions = useOptions('regions');
  return (
    <ResourceListPage
      resource="locations" basePath="/library/locations" title="Locations" description="Cities, towns, landmarks and natural features."
      writePermission={P.CONTENT_MANAGE}
      filters={[{ name: 'regionId', label: 'Region', options: regions.options }, { name: 'kind', label: 'Type', options: LOCATION_KINDS }]}
      columns={[nameCol(), langCol(), { key: 'region', header: 'Region', render: (r) => pickText(r.region?.translations) }, { key: 'kind', header: 'Type', render: (r) => r.kind.toLowerCase().replace('_', ' ') }]}
    />
  );
}

export function CategoriesList() {
  return (
    <ResourceListPage
      resource="categories" basePath="/library/categories" title="Cultural categories" description="The topics children explore, in display order."
      writePermission={P.CONTENT_MANAGE}
      columns={[
        { key: 'order', header: '#', render: (r) => <span className="inline-flex items-center gap-2"><span className="size-3 rounded-full" style={{ background: r.colorHex }} />{r.sortOrder}</span> },
        nameCol(), langCol(),
        { key: 'n', header: 'Facts · Communities', render: (r) => `${r.factCount} · ${r.communityCount}` },
      ]}
    />
  );
}

export function CommunitiesList() {
  const regions = useOptions('regions');
  const categories = useOptions('categories');
  return (
    <ResourceListPage
      resource="communities" basePath="/library/communities" title="Cultural communities" description="Communities, where they live and which topics apply to them."
      writePermission={P.CONTENT_MANAGE}
      filters={[{ name: 'regionId', label: 'Region', options: regions.options }, { name: 'categoryId', label: 'Category', options: categories.options }]}
      columns={[
        nameCol(), langCol(),
        { key: 'regions', header: 'Regions', render: (r) => [...new Set(r.locations.map((l) => pickText(l.region?.translations)))].join(', ') || '—' },
        { key: 'profile', header: 'Profile', render: (r) => (r.profile ? <span className="flex gap-1"><ContentStatusBadge status={r.profile.status} />{r.profile.isPlaceholder && <Tag tone="warn">placeholder</Tag>}</span> : <Tag>none</Tag>) },
        { key: 'facts', header: 'Facts', render: (r) => r.factCount },
      ]}
    />
  );
}

export function ProfilesList() {
  const communities = useOptions('communities');
  return (
    <ResourceListPage
      resource="profiles" basePath="/library/profiles" title="Community profiles" description="Child-facing overviews. Reviewed before they are published."
      writePermission={P.CONTENT_WRITE} archivedToggle={false}
      filters={[{ name: 'status', label: 'Status', options: STATUS_OPTIONS }, { name: 'communityId', label: 'Community', options: communities.options }]}
      columns={[
        { key: 'community', header: 'Community', render: (r) => <span className="font-bold">{pickText(r.community?.translations)}</span> },
        { key: 'status', header: 'Status', render: (r) => <span className="flex flex-wrap gap-1"><ContentStatusBadge status={r.status} />{r.isPlaceholder && <Tag tone="warn">placeholder</Tag>}{r.isSample && <Tag tone="sample">sample</Tag>}</span> },
        { key: 'langs', header: 'Languages', render: (r) => <LanguageDots translations={r.translations} field="overview" /> },
        { key: 'updated', header: 'Updated', render: (r) => new Date(r.updatedAt).toLocaleDateString() },
      ]}
    />
  );
}

export function FactsList() {
  const communities = useOptions('communities');
  const categories = useOptions('categories');
  return (
    <ResourceListPage
      resource="facts" basePath="/library/facts" title="Cultural facts" description="Short, referenced facts shown on cards in the app."
      writePermission={P.CONTENT_WRITE} archivedToggle={false}
      filters={[
        { name: 'status', label: 'Status', options: STATUS_OPTIONS },
        { name: 'communityId', label: 'Community', options: communities.options },
        { name: 'categoryId', label: 'Category', options: categories.options },
      ]}
      columns={[
        { key: 'title', header: 'Fact', render: (r) => <div><div className="font-bold">{pickText(r.translations, 'title')}</div><div className="text-xs text-ink-muted">{pickText(r.community?.translations)} · {pickText(r.category?.translations)}</div></div> },
        { key: 'status', header: 'Status', render: (r) => <span className="flex flex-wrap gap-1"><ContentStatusBadge status={r.status} />{r.isSample && <Tag tone="sample">sample</Tag>}</span> },
        { key: 'langs', header: 'Languages', render: (r) => <LanguageDots translations={r.translations} field="title" /> },
        { key: 'refs', header: 'Refs', render: (r) => r.sources.length },
        { key: 'ages', header: 'Ages', render: (r) => `${r.minAge}–${r.maxAge}` },
      ]}
    />
  );
}

export function SourcesList() {
  return (
    <ResourceListPage
      resource="sources" basePath="/library/sources" title="References" description="Books, articles, websites and interviews used to verify content."
      writePermission={P.CONTENT_WRITE}
      filters={[{ name: 'sourceType', label: 'Type', options: SOURCE_TYPES }]}
      columns={[
        { key: 'title', header: 'Title', render: (r) => <div><div className="font-bold">{r.title} {archivedTag(r)}</div><div className="text-xs text-ink-muted">{[r.author, r.publisher, r.publishedYear].filter(Boolean).join(' · ')}</div></div> },
        { key: 'type', header: 'Type', render: (r) => r.sourceType.toLowerCase() },
        { key: 'used', header: 'Used by', render: (r) => `${r.usage.facts} facts · ${r.usage.profiles} profiles` },
      ]}
    />
  );
}

