import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ArrowDown, ArrowUp, GripVertical, Plus, Save, Trash2 } from 'lucide-react';
import { LANGUAGES, pickText } from '../auth/permissions.js';
import { libraryService } from '../services/libraryService.js';
import { toApiError } from '../services/apiClient.js';
import { Card } from '../components/ui/Card.jsx';
import { Button } from '../components/ui/Button.jsx';
import { TextAreaField } from '../components/forms/MoreFields.jsx';
import { ImageUpload } from '../components/media/ImageUpload.jsx';
import { FormAlert } from '../components/forms/FormAlert.jsx';
import { SlidePreview } from './SlidePreview.jsx';

/** Local, editable copy of a slide. */
const draftOf = (s) => ({
  translations: { en: s.translations.en?.text || '', am: s.translations.am?.text || '', om: s.translations.om?.text || '' },
  dialogue: s.dialogue.map((d) => ({ characterId: d.characterId, translations: { en: d.translations.en?.line || '', am: d.translations.am?.line || '', om: d.translations.om?.line || '' } })),
  factId: s.factId || '',
});

function toBody(d) {
  const translations = {};
  for (const { code } of LANGUAGES) translations[code] = d.translations[code].trim() ? { text: d.translations[code].trim() } : null;
  return {
    translations,
    factId: d.factId || null,
    dialogue: d.dialogue
      .filter((x) => x.characterId && Object.values(x.translations).some((v) => v.trim()))
      .map((x) => ({ characterId: x.characterId, translations: Object.fromEntries(LANGUAGES.filter((l) => x.translations[l.code].trim()).map((l) => [l.code, { line: x.translations[l.code].trim() }])) })),
  };
}

export function SlidesStep({ story, service, onChanged, readOnly }) {
  const [selectedId, setSelectedId] = useState(story.slides[0]?.id || null);
  const [lang, setLang] = useState(story.originalLanguage);
  const [error, setError] = useState(null);
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);
  const [dragId, setDragId] = useState(null);
  const facts = useQuery({ queryKey: ['lookup', 'published-facts'], queryFn: () => libraryService.list('facts', { status: 'PUBLISHED', pageSize: 100 }) });

  const slide = story.slides.find((s) => s.id === selectedId) || null;

  const run = async (fn) => {
    setError(null);
    setSaved(false);
    setBusy(true);
    try {
      return await fn();
    } catch (e) {
      const err = toApiError(e);
      setError(err.details?.length ? `${err.message}: ${err.details.map((d) => d.message).join('; ')}` : err.message);
    } finally {
      setBusy(false);
    }
  };

  const addSlide = (position) =>
    run(async () => {
      const res = await service.addSlide(story.id, position ? { position } : {});
      onChanged(res.story);
      setSelectedId(res.slideId);
    });

  const move = (from, to) =>
    run(async () => {
      const ids = story.slides.map((s) => s.id);
      const [id] = ids.splice(from, 1);
      ids.splice(to, 0, id);
      onChanged(await service.reorder(story.id, ids));
    });

  const saveSlide = (draft) =>
    run(async () => {
      onChanged(await service.updateSlide(story.id, slide.id, toBody(draft)));
      setSaved(true);
    });

  // Replacing the illustration saves immediately and never touches the text.
  const replaceIllustration = (asset) => run(async () => onChanged(await service.updateSlide(story.id, slide.id, { illustrationAssetId: asset.id })));

  const removeSlide = () =>
    run(async () => {
      const idx = story.slides.findIndex((s) => s.id === slide.id);
      const next = await service.deleteSlide(story.id, slide.id);
      onChanged(next);
      setSelectedId(next.slides[Math.max(0, idx - 1)]?.id || null);
    });

  return (
    <div className="grid gap-6 xl:grid-cols-[260px_1fr_340px]">
      {/* Slide list */}
      <Card className="p-3">
        <div className="mb-2 flex items-center justify-between px-1">
          <h3 className="font-extrabold">Slides ({story.slides.length})</h3>
        </div>
        <ol className="space-y-2" aria-label="Slides in order">
          {story.slides.map((s, i) => (
            <li
              key={s.id}
              draggable={!readOnly}
              onDragStart={() => setDragId(s.id)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => {
                const from = story.slides.findIndex((x) => x.id === dragId);
                if (from >= 0 && from !== i) move(from, i);
                setDragId(null);
              }}
              className={`flex items-center gap-2 rounded-xl border-2 p-1.5 ${s.id === selectedId ? 'border-brand-500 bg-brand-50' : 'border-transparent hover:bg-cream'}`}
            >
              {!readOnly && <GripVertical className="size-4 shrink-0 cursor-grab text-ink-muted" aria-hidden />}
              <button type="button" className="flex min-w-0 flex-1 items-center gap-2 text-left" onClick={() => setSelectedId(s.id)} aria-current={s.id === selectedId}>
                {s.illustration ? <img src={s.illustration.variants?.['480']?.url || s.illustration.url} alt="" className="h-9 w-14 shrink-0 rounded-md object-cover" /> : <span className="grid h-9 w-14 shrink-0 place-items-center rounded-md bg-stone-200 text-[10px] font-bold text-stone-500">no image</span>}
                <span className="min-w-0">
                  <span className="block text-xs font-extrabold">Slide {s.position}</span>
                  <span className="block truncate text-xs text-ink-muted">{pickText(s.translations, 'text')}</span>
                </span>
              </button>
              {!readOnly && (
                <span className="flex flex-col">
                  <button type="button" className="rounded p-0.5 hover:bg-white disabled:opacity-30" disabled={i === 0 || busy} onClick={() => move(i, i - 1)} aria-label={`Move slide ${s.position} up`}><ArrowUp className="size-3.5" /></button>
                  <button type="button" className="rounded p-0.5 hover:bg-white disabled:opacity-30" disabled={i === story.slides.length - 1 || busy} onClick={() => move(i, i + 1)} aria-label={`Move slide ${s.position} down`}><ArrowDown className="size-3.5" /></button>
                </span>
              )}
            </li>
          ))}
        </ol>
        {!readOnly && <Button className="mt-3 w-full" icon={Plus} loading={busy} onClick={() => addSlide()}>Add slide</Button>}
      </Card>

      <div className="space-y-4 xl:col-span-2">
        <FormAlert>{error}</FormAlert>
        {!slide && <Card><p className="text-ink-muted">Add the first slide to start the story.</p></Card>}
        {slide && (
          <SlideEditor
            key={slide.id}
            slide={slide}
            story={story}
            lang={lang}
            setLang={setLang}
            facts={facts.data?.items || []}
            readOnly={readOnly}
            busy={busy}
            saved={saved}
            onSave={saveSlide}
            onReplaceIllustration={replaceIllustration}
            onInsertAfter={() => addSlide(slide.position + 1)}
            onDelete={removeSlide}
            onDirty={() => setSaved(false)}
          />
        )}
      </div>
    </div>
  );
}

/** Editor for one slide. Keyed by slide id, so its draft starts fresh for every slide. */
function SlideEditor({ slide, story, lang, setLang, facts, readOnly, busy, saved, onSave, onReplaceIllustration, onInsertAfter, onDelete, onDirty }) {
  const [draft, setDraftState] = useState(() => draftOf(slide));
  const setDraft = (d) => {
    setDraftState(d);
    onDirty();
  };
  const previewSlide = { ...slide, translations: Object.fromEntries(LANGUAGES.map((l) => [l.code, { text: draft.translations[l.code] }])), dialogue: draft.dialogue.map((d) => ({ characterId: d.characterId, translations: Object.fromEntries(LANGUAGES.map((l) => [l.code, { line: d.translations[l.code] }])) })), fact: draft.factId ? {} : null };

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_340px]">

          <Card className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="text-lg font-extrabold">Slide {slide.position}</h3>
              <div role="tablist" aria-label="Editing language" className="flex gap-1.5">
                {LANGUAGES.map((l) => (
                  <button key={l.code} type="button" role="tab" aria-selected={lang === l.code} onClick={() => setLang(l.code)} className={`rounded-full px-3 py-1 text-sm font-bold ring-2 ${lang === l.code ? 'bg-brand-500 text-white ring-brand-500' : 'ring-line'}`}>
                    <span lang={l.code}>{l.native}</span>
                  </button>
                ))}
              </div>
            </div>
            <ImageUpload label="Illustration" purpose="SLIDE_ILLUSTRATION" asset={slide.illustration} onUploaded={onReplaceIllustration} disabled={readOnly || busy} hint="Replacing the illustration keeps the text. Only the story's own artwork — never stock photos." />
            <TextAreaField
              label={`Story text (${LANGUAGES.find((l) => l.code === lang).label})`}
              rows={4}
              lang={lang}
              value={draft.translations[lang]}
              disabled={readOnly}
              onChange={(e) => setDraft({ ...draft, translations: { ...draft.translations, [lang]: e.target.value } })}
            />
            <fieldset className="rounded-2xl border-2 border-line p-4">
              <legend className="px-1 text-sm font-extrabold">Character dialogue</legend>
              {!story.characters.length && <p className="text-sm text-ink-muted">Add characters in step 2 to give them lines.</p>}
              <div className="space-y-2">
                {draft.dialogue.map((d, i) => (
                  <div key={i} className="grid gap-2 sm:grid-cols-[160px_1fr_auto]">
                    <select aria-label={`Speaker ${i + 1}`} disabled={readOnly} className="rounded-xl border-2 border-line bg-white px-2 py-2" value={d.characterId} onChange={(e) => setDraft({ ...draft, dialogue: draft.dialogue.map((x, j) => (j === i ? { ...x, characterId: e.target.value } : x)) })}>
                      <option value="">Who speaks?</option>
                      {story.characters.map((c) => <option key={c.id} value={c.id}>{pickText(c.translations)}</option>)}
                    </select>
                    <input aria-label={`Line ${i + 1}`} lang={lang} disabled={readOnly} className="rounded-xl border-2 border-line bg-white px-3 py-2" placeholder="What they say" value={d.translations[lang]} onChange={(e) => setDraft({ ...draft, dialogue: draft.dialogue.map((x, j) => (j === i ? { ...x, translations: { ...x.translations, [lang]: e.target.value } } : x)) })} />
                    {!readOnly && <Button type="button" variant="ghost" icon={Trash2} aria-label={`Remove line ${i + 1}`} onClick={() => setDraft({ ...draft, dialogue: draft.dialogue.filter((_, j) => j !== i) })} />}
                  </div>
                ))}
              </div>
              {!readOnly && story.characters.length > 0 && (
                <Button type="button" variant="secondary" icon={Plus} className="mt-3" onClick={() => setDraft({ ...draft, dialogue: [...draft.dialogue, { characterId: story.characters[0].id, translations: { en: '', am: '', om: '' } }] })}>Add a line</Button>
              )}
            </fieldset>
            <label className="block">
              <span className="mb-1.5 block text-sm font-bold">Cultural fact pop-up (optional)</span>
              <select aria-label="Cultural fact" disabled={readOnly} className="w-full rounded-xl border-2 border-line bg-white px-3 py-2.5" value={draft.factId} onChange={(e) => setDraft({ ...draft, factId: e.target.value })}>
                <option value="">No fact on this slide</option>
                {facts.map((f) => <option key={f.id} value={f.id}>{pickText(f.translations, 'title')} — {pickText(f.community?.translations)}</option>)}
              </select>
              <span className="mt-1 block text-xs text-ink-muted">Only published, referenced facts can be attached.</span>
            </label>
            {!readOnly && (
              <div className="flex flex-wrap items-center gap-2">
                <Button icon={Save} loading={busy} onClick={() => onSave(draft)}>Save slide</Button>
                <Button variant="secondary" icon={Plus} disabled={busy} onClick={onInsertAfter}>Insert slide after</Button>
                <Button variant="danger" icon={Trash2} disabled={busy} onClick={onDelete}>Delete slide</Button>
                {saved && <span role="status" className="text-sm font-bold text-brand-700">Saved.</span>}
              </div>
            )}
          </Card>
      <div>
        <h3 className="mb-2 font-extrabold">Preview</h3>
        <SlidePreview slide={previewSlide} lang={lang} characters={story.characters} />
      </div>
    </div>
  );
}
