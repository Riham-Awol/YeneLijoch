import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowDown, ArrowLeft, ArrowUp, Pencil, Plus, Trash2 } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router';
import { z } from 'zod';
import { LANGUAGES, PERMISSIONS as P, pickText } from '../auth/permissions.js';
import { useAuth } from '../auth/useAuth.js';
import { educationService } from '../services/libraryService.js';
import { toApiError } from '../services/apiClient.js';
import { Button } from '../components/ui/Button.jsx';
import { Card } from '../components/ui/Card.jsx';
import { PageHeader } from '../components/ui/PageHeader.jsx';
import { FormAlert } from '../components/forms/FormAlert.jsx';
import { SelectField, TextField } from '../components/forms/TextField.jsx';
import { TranslationFields } from '../components/forms/TranslationFields.jsx';
import { emptyTranslations, fromTranslationMap, toTranslationInput } from '../components/forms/translationUtils.js';
import { ImageUpload } from '../components/media/ImageUpload.jsx';
import { Tag } from '../components/data/ContentStatusBadge.jsx';
import { FormCard } from '../library/formKit.jsx';
import { atLeastOneLanguage, useEntityForm } from '../library/formUtils.js';
import { useOptions } from '../library/useLookups.js';
import { WorkflowPanel } from '../library/WorkflowPanel.jsx';
import { useStoryOptions } from './useStoryOptions.js';
import { LanguageVersionsPanel } from './LanguageVersionsPanel.jsx';
import { QuestionEditor } from './QuestionEditor.jsx';
import { GameItemEditor } from './GameItemEditor.jsx';
import { BANDS, BAND_DEFAULTS, DEFAULT_PALETTE, GAME_TYPES, QUESTION_TYPES } from './constants.js';

const age = z.string().regex(/^\d{1,2}$/, 'Age').refine((v) => Number(v) >= 3 && Number(v) <= 10, '3–10');
const count = z.string().refine((v) => v === '' || (/^\d{1,2}$/.test(v) && Number(v) >= 1 && Number(v) <= 20), '1–20');
const schema = z
  .object({
    type: z.string(),
    originalLanguage: z.string(),
    storyId: z.string(),
    communityId: z.string(),
    minAge: age,
    maxAge: age,
    perBand: z.object({ '3-5': count, '6-8': count, '9-10': count }),
    palette: z.string().refine((v) => v.trim() === '' || v.split(',').every((c) => /^#[0-9A-Fa-f]{6}$/.test(c.trim())), 'Colours like #FDD835, separated by commas'),
    translations: atLeastOneLanguage('title', 'title'),
  })
  .refine((v) => Number(v.minAge) <= Number(v.maxAge), { path: ['maxAge'], message: 'Must be at least the minimum age' });

/** Title, links, ages and (for games) the per-age settings. */
function InfoForm({ kind, item, isNew, readOnly, onSubmit }) {
  const stories = useStoryOptions();
  const communities = useOptions('communities');
  const [lineArt, setLineArt] = useState(item?.image ?? null);
  const f = useEntityForm({
    schema,
    defaultValues: {
      type: item?.type ?? 'MEMORY_CARDS',
      originalLanguage: item?.originalLanguage ?? 'en',
      storyId: item?.storyId ?? '',
      communityId: item?.communityId ?? '',
      minAge: String(item?.minAge ?? 3),
      maxAge: String(item?.maxAge ?? 10),
      perBand: Object.fromEntries(BANDS.map((b) => [b, item?.config?.perBand?.[b] ? String(item.config.perBand[b]) : ''])),
      palette: (item?.config?.palette ?? []).join(', '),
      translations: item ? fromTranslationMap(item.translations, ['title', 'instructions']) : emptyTranslations(['title', 'instructions']),
    },
    onSubmit,
    toBody: (v) => {
      const body = {
        ...(isNew ? { originalLanguage: v.originalLanguage } : {}),
        storyId: v.storyId || null,
        communityId: v.communityId || null,
        minAge: Number(v.minAge),
        maxAge: Number(v.maxAge),
        translations: toTranslationInput(v.translations, 'title', { editing: !isNew }),
      };
      if (kind === 'game') {
        if (isNew) body.type = v.type;
        const perBand = Object.fromEntries(BANDS.filter((b) => v.perBand[b]).map((b) => [b, Number(v.perBand[b])]));
        const palette = v.palette.trim() ? v.palette.split(',').map((c) => c.trim().toUpperCase()) : null;
        body.config = Object.keys(perBand).length || palette ? { ...(Object.keys(perBand).length ? { perBand } : {}), ...(palette ? { palette } : {}) } : null;
        body.imageAssetId = lineArt?.id ?? null;
      }
      return body;
    },
  });
  const e = f.formState.errors;
  const type = isNew ? f.watch('type') : item?.type;
  const typeInfo = GAME_TYPES.find((t) => t.value === type);
  return (
    <FormCard onSubmit={f.submit} formError={f.formError} isSubmitting={f.formState.isSubmitting} readOnly={readOnly} submitLabel={isNew ? 'Create' : 'Save details'}>
      {kind === 'game' && (
        <div>
          {isNew ? <SelectField label="Game type" options={GAME_TYPES} {...f.register('type')} /> : <p className="text-sm font-bold">Game type: {typeInfo?.label}</p>}
          <p className="mt-1 text-xs text-ink-muted">{typeInfo?.help}</p>
        </div>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        {isNew && <SelectField label="Original language" options={LANGUAGES.map((l) => ({ value: l.code, label: l.native }))} {...f.register('originalLanguage')} />}
        <SelectField label="Story" options={[{ value: '', label: 'Not linked to a story' }, ...stories.options]} {...f.register('storyId')} />
        <SelectField label="Community" options={[{ value: '', label: 'Shared by many communities' }, ...communities.options]} {...f.register('communityId')} />
        <TextField label="Youngest age" inputMode="numeric" error={e.minAge?.message} {...f.register('minAge')} />
        <TextField label="Oldest age" inputMode="numeric" error={e.maxAge?.message} {...f.register('maxAge')} />
      </div>
      <TranslationFields register={f.register} errors={e} watch={f.watch} fields={[{ name: 'title', label: 'Title' }, { name: 'instructions', label: 'Instructions for the child', multiline: true, rows: 2 }]} />
      {e.translations?.message && <p role="alert" className="text-sm font-semibold text-berbere-600">{e.translations.message}</p>}
      {kind === 'game' && BAND_DEFAULTS[type] && (
        <fieldset className="rounded-2xl border-2 border-line p-4">
          <legend className="px-1 text-sm font-extrabold">How much per age group</legend>
          <div className="grid gap-3 sm:grid-cols-3">
            {BANDS.map((b) => (
              <TextField key={b} label={`Ages ${b.replace('-', '–')}`} inputMode="numeric" placeholder={`default ${BAND_DEFAULTS[type][b]}`} error={e.perBand?.[b]?.message} {...f.register(`perBand.${b}`)} />
            ))}
          </div>
          <p className="mt-2 text-xs text-ink-muted">Leave empty to use the default. Younger children get fewer cards, pictures or rounds.</p>
        </fieldset>
      )}
      {kind === 'game' && type === 'COLORING' && (
        <div className="grid gap-4 sm:grid-cols-[240px_1fr]">
          <ImageUpload label="Line drawing" purpose="ACTIVITY" aspect="aspect-square" asset={lineArt} disabled={readOnly} onUploaded={setLineArt} hint="Black lines on white, with closed shapes." />
          <TextField label="Colours" placeholder={DEFAULT_PALETTE.join(', ')} error={e.palette?.message} hint="Leave empty for the default colours." {...f.register('palette')} />
        </div>
      )}
    </FormCard>
  );
}

const questionSummary = (q) => `${QUESTION_TYPES.find((t) => t.value === q.type)?.label}${q.minAge > 3 ? ` · ages ${q.minAge}+` : ''}`;

/** Editor for a quiz (kind="quiz", questions) or a game (kind="game", items). */
export function ActivityEditorPage({ kind }) {
  const resource = kind === 'quiz' ? 'quizzes' : 'games';
  const children = kind === 'quiz' ? 'questions' : 'items';
  const basePath = `/education/${resource}`;
  const { id } = useParams();
  const isNew = !id || id === 'new';
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { can } = useAuth();
  const [error, setError] = useState(null);
  const [editing, setEditing] = useState(null); // { id } | { new: true, kind }
  const key = ['education', resource, 'item', id];
  const query = useQuery({ queryKey: key, queryFn: () => educationService.get(resource, id), enabled: !isNew });
  const item = query.data;
  const readOnly = !can(P.EDUCATION_MANAGE) || item?.status === 'ARCHIVED';

  const refresh = (next) => {
    queryClient.setQueryData(['education', resource, 'item', next.id], next);
    queryClient.invalidateQueries({ queryKey: ['library', resource], exact: false });
  };
  const run = useMutation({
    mutationFn: (fn) => fn(),
    onMutate: () => setError(null),
    onSuccess: (next) => next && refresh(next),
    onError: (e) => {
      const err = toApiError(e);
      setError(err.details?.length ? `${err.message}: ${err.details.map((d) => d.message).join('; ')}` : err.message);
    },
  });

  const saveInfo = async (body) => {
    const next = isNew ? await educationService.create(resource, body) : await educationService.update(resource, id, body);
    refresh(next);
    if (isNew) navigate(`${basePath}/${next.id}`, { replace: true });
  };
  const saveChild = async (body) => {
    const next = editing.new ? await educationService.sub(resource, id, 'post', children, body) : await educationService.sub(resource, id, 'patch', `${children}/${editing.id}`, body);
    refresh(next);
    setEditing(null);
  };
  const move = (index, delta) => {
    const ids = item[children].map((c) => c.id);
    [ids[index], ids[index + delta]] = [ids[index + delta], ids[index]];
    run.mutate(() => educationService.sub(resource, id, 'put', `${children}/order`, { ids }));
  };

  if (!isNew && query.isLoading) return <p className="text-ink-muted">Loading…</p>;
  if (!isNew && query.isError) return <FormAlert>{toApiError(query.error).message}</FormAlert>;
  const noun = kind === 'quiz' ? 'quiz' : 'game';

  return (
    <>
      <Link to={basePath} className="mb-3 inline-flex items-center gap-1 text-sm font-bold text-brand-700 hover:underline"><ArrowLeft className="size-4" /> Back to list</Link>
      <PageHeader title={isNew ? `New ${noun}` : pickText(item.translations, 'title')} description={isNew ? undefined : `/${item.slug}`} />
      {item?.isSample && <div className="mb-4"><Tag tone="sample">Sample content — must be reviewed before release</Tag></div>}
      {error && <div className="mb-4"><FormAlert>{error}</FormAlert></div>}
      <div className={isNew ? '' : 'grid gap-6 lg:grid-cols-[1fr_340px]'}>
        <div className="space-y-6">
          <InfoForm key={item?.updatedAt ?? 'new'} kind={kind} item={item} isNew={isNew} readOnly={readOnly} onSubmit={saveInfo} />
          {!isNew && (
            <Card>
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-lg font-extrabold">{kind === 'quiz' ? 'Questions' : 'Cards and pictures'}</h2>
                {!readOnly && !editing && (
                  <div className="flex flex-wrap gap-2">
                    {kind === 'game' && item.type === 'PICTURE_SORTING' && <Button variant="secondary" icon={Plus} onClick={() => setEditing({ new: true, kind: 'GROUP' })}>Add group</Button>}
                    {!(kind === 'game' && item.type === 'COLORING') && <Button icon={Plus} onClick={() => setEditing({ new: true, kind: 'ITEM' })}>{kind === 'quiz' ? 'Add question' : 'Add picture'}</Button>}
                  </div>
                )}
              </div>
              {kind === 'game' && item.type === 'COLORING' && <p className="text-sm text-ink-muted">Colouring games use the line drawing above. No cards needed.</p>}
              <ol className="space-y-2">
                {item[children].map((c, i) =>
                  editing?.id === c.id ? (
                    <li key={c.id}>
                      {kind === 'quiz' ? <QuestionEditor question={c} hasStory={!!item.storyId} onSave={saveChild} onCancel={() => setEditing(null)} /> : <GameItemEditor game={item} item={c} onSave={saveChild} onCancel={() => setEditing(null)} />}
                    </li>
                  ) : (
                    <li key={c.id} className="flex items-center gap-3 rounded-xl border-2 border-line p-2">
                      <span className="w-6 text-center font-extrabold text-ink-muted">{c.position}</span>
                      {(c.image || c.options?.find((o) => o.image)?.image) && <img src={(c.image || c.options.find((o) => o.image).image).variants?.['480']?.url || (c.image || c.options.find((o) => o.image).image).url} alt="" className="size-12 rounded-lg object-cover" />}
                      <div className="min-w-0 flex-1">
                        {kind === 'quiz' ? (
                          <>
                            <div className="truncate font-bold">{pickText(c.translations, 'prompt')}</div>
                            <div className="text-xs text-ink-muted">{questionSummary(c)} · {c.type === 'TRUE_FALSE' ? (c.answerTrue === null ? 'answer not set' : `answer: ${c.answerTrue ? 'true' : 'false'}`) : `${c.options.length} answers`}</div>
                          </>
                        ) : (
                          <>
                            <div className="truncate font-bold">{c.kind === 'GROUP' ? `Group: ${pickText(c.translations, 'label')}` : pickText(c.translations, 'label') === '—' ? `Picture ${c.position}` : pickText(c.translations, 'label')}</div>
                            <div className="text-xs text-ink-muted">{c.groupKey ? `group ${c.groupKey}` : ''}{c.audio ? ' · has sound' : ''}</div>
                          </>
                        )}
                      </div>
                      {!readOnly && !editing && (
                        <div className="flex shrink-0 gap-1">
                          <Button variant="ghost" icon={ArrowUp} aria-label={`Move ${c.position} up`} disabled={i === 0 || run.isPending} onClick={() => move(i, -1)} />
                          <Button variant="ghost" icon={ArrowDown} aria-label={`Move ${c.position} down`} disabled={i === item[children].length - 1 || run.isPending} onClick={() => move(i, 1)} />
                          <Button variant="ghost" icon={Pencil} aria-label={`Edit ${c.position}`} onClick={() => setEditing({ id: c.id })} />
                          <Button variant="ghost" icon={Trash2} aria-label={`Delete ${c.position}`} disabled={run.isPending} onClick={() => window.confirm('Delete this for good?') && run.mutate(() => educationService.sub(resource, id, 'delete', `${children}/${c.id}`))} />
                        </div>
                      )}
                    </li>
                  ),
                )}
              </ol>
              {editing?.new && (
                <div className="mt-3">
                  {kind === 'quiz' ? <QuestionEditor hasStory={!!item.storyId} onSave={saveChild} onCancel={() => setEditing(null)} /> : <GameItemEditor game={item} kind={editing.kind} onSave={saveChild} onCancel={() => setEditing(null)} />}
                </div>
              )}
            </Card>
          )}
        </div>
        {!isNew && (
          <div className="space-y-4">
            <Card>
              <h2 className="font-extrabold">Checklist</h2>
              {item.checklist.length ? (
                <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-berbere-600">{item.checklist.map((p) => <li key={p}>{p}</li>)}</ul>
              ) : (
                <p className="mt-2 text-sm font-bold text-brand-700">Ready for review.</p>
              )}
            </Card>
            <WorkflowPanel item={item} kind="education" busy={run.isPending} onAction={(action, notes) => run.mutateAsync(() => educationService.action(resource, id, action, notes)).catch(() => {})} />
            <LanguageVersionsPanel resource={resource} item={item} onChanged={refresh} />
          </div>
        )}
      </div>
    </>
  );
}
