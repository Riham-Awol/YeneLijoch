import { PERMISSIONS as P, pickText } from '../auth/permissions.js';
import { educationService } from '../services/libraryService.js';
import { ResourceListPage } from '../library/ResourceListPage.jsx';
import { ContentStatusBadge, LanguageDots, Tag } from '../components/data/ContentStatusBadge.jsx';
import { STATUS_OPTIONS } from '../library/constants.js';
import { GAME_TYPES } from './constants.js';

const status = (r) => <span className="flex flex-wrap gap-1"><ContentStatusBadge status={r.status} />{r.isSample && <Tag tone="sample">sample</Tag>}</span>;
const thumb = (img) => (img ? <img src={img.variants?.['480']?.url || img.url} alt="" className="size-10 rounded-lg object-cover" /> : <span className="inline-block size-10 rounded-lg bg-cream" />);

export function VocabularyList() {
  return (
    <ResourceListPage
      service={educationService} resource="vocabulary" basePath="/education/vocabulary" title="Vocabulary" description="Words children learn, with pictures, meanings and pronunciation."
      writePermission={P.EDUCATION_MANAGE} archivedToggle={false}
      filters={[{ name: 'status', label: 'Status', options: STATUS_OPTIONS }]}
      columns={[
        { key: 'image', header: '', render: (r) => thumb(r.image) },
        { key: 'word', header: 'Word', render: (r) => <div><div className="font-bold">{pickText(r.translations, 'word')}</div><div className="text-xs text-ink-muted" lang="am">{r.translations.am?.word}</div></div> },
        { key: 'status', header: 'Status', render: status },
        { key: 'langs', header: 'Languages', render: (r) => <LanguageDots translations={r.translations} field="word" /> },
        { key: 'story', header: 'Story', render: (r) => r.story?.title ?? '—' },
      ]}
    />
  );
}

export function QuizzesList() {
  return (
    <ResourceListPage
      service={educationService} resource="quizzes" basePath="/education/quizzes" title="Quizzes" description="Friendly questions about stories and culture, adapted to each age."
      writePermission={P.EDUCATION_MANAGE} archivedToggle={false}
      filters={[{ name: 'status', label: 'Status', options: STATUS_OPTIONS }]}
      columns={[
        { key: 'title', header: 'Quiz', render: (r) => <div><div className="font-bold">{pickText(r.translations, 'title')}</div><div className="text-xs text-ink-muted">{r.questions.length} questions · ages {r.minAge}–{r.maxAge}{r.story ? ` · ${r.story.title}` : ''}</div></div> },
        { key: 'status', header: 'Status', render: status },
        { key: 'langs', header: 'Languages', render: (r) => <LanguageDots translations={r.translations} field="title" /> },
        { key: 'check', header: 'Checklist', render: (r) => (r.checklist.length ? <span className="text-xs font-bold text-berbere-600">{r.checklist.length} to fix</span> : <span className="text-xs font-bold text-brand-700">complete</span>) },
      ]}
    />
  );
}

export function GamesList() {
  return (
    <ResourceListPage
      service={educationService} resource="games" basePath="/education/games" title="Games" description="Matching, memory, sorting, story puzzles, colouring and listening games."
      writePermission={P.EDUCATION_MANAGE} archivedToggle={false}
      filters={[{ name: 'status', label: 'Status', options: STATUS_OPTIONS }, { name: 'type', label: 'Type', options: GAME_TYPES }]}
      columns={[
        { key: 'image', header: '', render: (r) => thumb(r.image ?? r.items.find((i) => i.image)?.image) },
        { key: 'title', header: 'Game', render: (r) => <div><div className="font-bold">{pickText(r.translations, 'title')}</div><div className="text-xs text-ink-muted">{GAME_TYPES.find((t) => t.value === r.type)?.label} · ages {r.minAge}–{r.maxAge}</div></div> },
        { key: 'status', header: 'Status', render: status },
        { key: 'langs', header: 'Languages', render: (r) => <LanguageDots translations={r.translations} field="title" /> },
        { key: 'check', header: 'Checklist', render: (r) => (r.checklist.length ? <span className="text-xs font-bold text-berbere-600">{r.checklist.length} to fix</span> : <span className="text-xs font-bold text-brand-700">complete</span>) },
      ]}
    />
  );
}
