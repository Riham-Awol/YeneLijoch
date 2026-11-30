import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft } from 'lucide-react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router';
import { storiesService } from '../services/storiesService.js';
import { toApiError } from '../services/apiClient.js';
import { useAuth } from '../auth/useAuth.js';
import { PERMISSIONS as P, pickText } from '../auth/permissions.js';
import { PageHeader } from '../components/ui/PageHeader.jsx';
import { FormAlert } from '../components/forms/FormAlert.jsx';
import { ContentStatusBadge, Tag } from '../components/data/ContentStatusBadge.jsx';
import { BasicInfoStep } from './BasicInfoStep.jsx';
import { CharactersStep } from './CharactersStep.jsx';
import { SlidesStep } from './SlidesStep.jsx';
import { ReviewStep } from './ReviewStep.jsx';
import { TranslationsStep } from './TranslationsStep.jsx';

const STEPS = [
  { key: 'info', label: '1. Basic information' },
  { key: 'characters', label: '2. Characters' },
  { key: 'slides', label: '3. Slides' },
  { key: 'review', label: '4. Review' },
  { key: 'translations', label: 'Translations & narration' },
];

export function StoryEditorPage() {
  const { id } = useParams();
  const isNew = !id || id === 'new';
  const [params, setParams] = useSearchParams();
  const step = isNew ? 'info' : params.get('step') || 'info';
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { can } = useAuth();
  const [error, setError] = useState(null);
  const query = useQuery({ queryKey: ['story', id], queryFn: () => storiesService.get(id), enabled: !isNew });
  const story = query.data;
  const readOnly = !can(P.STORIES_WRITE) || story?.status === 'ARCHIVED';

  const onChanged = (next) => {
    queryClient.setQueryData(['story', next.id], next);
    queryClient.invalidateQueries({ queryKey: ['library', 'stories'] });
  };

  const saveInfo = async (body) => {
    if (isNew) {
      const created = await storiesService.create(body);
      onChanged(created);
      navigate(`/stories/${created.id}?step=characters`, { replace: true });
    } else {
      onChanged(await storiesService.update(id, body));
    }
  };

  const act = useMutation({
    mutationFn: ({ action, notes }) => storiesService.action(id, action, notes),
    onMutate: () => setError(null),
    onSuccess: onChanged,
    onError: (e) => {
      const err = toApiError(e);
      setError(err.details?.length ? `${err.message}: ${err.details.map((d) => d.message).join('; ')}` : err.message);
    },
  });

  if (!isNew && query.isLoading) return <p className="text-ink-muted">Loading…</p>;
  if (!isNew && query.isError) return <FormAlert>{toApiError(query.error).message}</FormAlert>;

  return (
    <>
      <Link to="/stories" className="mb-3 inline-flex items-center gap-1 text-sm font-bold text-brand-700 hover:underline"><ArrowLeft className="size-4" /> All stories</Link>
      <PageHeader
        title={isNew ? 'New story' : pickText(story.translations, 'title')}
        description={isNew ? 'Start with the basics. You can add characters and slides next.' : `${story.slides.length} slides · ages ${story.minAge}–${story.maxAge}`}
        actions={!isNew && <span className="flex gap-2"><ContentStatusBadge status={story.status} />{story.isSample && <Tag tone="sample">sample</Tag>}</span>}
      />
      <nav className="mb-6 flex flex-wrap gap-2" aria-label="Story editor steps">
        {STEPS.map((s) => (
          <button
            key={s.key}
            type="button"
            disabled={isNew && s.key !== 'info'}
            aria-current={step === s.key ? 'step' : undefined}
            onClick={() => setParams({ step: s.key })}
            className={`rounded-full px-4 py-2 text-sm font-bold ring-2 disabled:opacity-40 ${step === s.key ? 'bg-ink text-white ring-ink' : 'bg-white ring-line hover:bg-cream'}`}
          >
            {s.label}
          </button>
        ))}
      </nav>
      {error && <div className="mb-4"><FormAlert>{error}</FormAlert></div>}
      {step === 'info' && <BasicInfoStep key={story?.updatedAt || 'new'} story={story} onSave={saveInfo} readOnly={readOnly} />}
      {step === 'characters' && story && <CharactersStep story={story} service={storiesService} onChanged={onChanged} readOnly={readOnly} />}
      {step === 'slides' && story && <SlidesStep story={story} service={storiesService} onChanged={onChanged} readOnly={readOnly} />}
      {step === 'translations' && story && <TranslationsStep key={story.id} story={story} service={storiesService} onChanged={onChanged} readOnly={!can(P.STORIES_WRITE) || story.status === 'ARCHIVED'} />}
      {step === 'review' && story && <ReviewStep story={story} busy={act.isPending} onAction={(action, notes) => act.mutateAsync({ action, notes }).catch(() => {})} />}
    </>
  );
}
