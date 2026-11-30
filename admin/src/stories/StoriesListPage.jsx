import { PERMISSIONS as P, pickText } from '../auth/permissions.js';
import { ResourceListPage } from '../library/ResourceListPage.jsx';
import { ContentStatusBadge, LanguageDots, Tag } from '../components/data/ContentStatusBadge.jsx';
import { useOptions } from '../library/useLookups.js';
import { STATUS_OPTIONS } from '../library/constants.js';
import { storiesService } from '../services/storiesService.js';

export function StoriesListPage() {
  const communities = useOptions('communities');
  const categories = useOptions('categories');
  return (
    <ResourceListPage
      resource="stories"
      basePath="/stories"
      title="Stories"
      description="Illustrated, slide-based stories. Children only see published stories."
      writePermission={P.STORIES_WRITE}
      archivedToggle={false}
      fetcher={storiesService.list}
      filters={[
        { name: 'status', label: 'Status', options: STATUS_OPTIONS },
        { name: 'communityId', label: 'Community', options: communities.options },
        { name: 'categoryId', label: 'Category', options: categories.options },
      ]}
      columns={[
        {
          key: 'cover',
          header: '',
          render: (s) => (s.cover ? <img src={s.cover.variants?.['480']?.url || s.cover.url} alt="" className="h-12 w-20 rounded-lg object-cover" /> : <div className="h-12 w-20 rounded-lg bg-stone-100" />),
        },
        { key: 'title', header: 'Title', render: (s) => <div><div className="font-bold">{pickText(s.translations, 'title')}</div><div className="text-xs text-ink-muted">Ages {s.minAge}–{s.maxAge} · {s.kind.toLowerCase()}</div></div> },
        { key: 'status', header: 'Status', render: (s) => <span className="flex flex-wrap gap-1"><ContentStatusBadge status={s.status} />{s.isFeatured && <Tag tone="warn">featured</Tag>}{s.isSample && <Tag tone="sample">sample</Tag>}</span> },
        { key: 'slides', header: 'Slides', render: (s) => s.slideCount },
        { key: 'langs', header: 'Languages', render: (s) => <LanguageDots translations={s.translations} field="title" /> },
        { key: 'updated', header: 'Updated', render: (s) => new Date(s.updatedAt).toLocaleDateString() },
      ]}
    />
  );
}
