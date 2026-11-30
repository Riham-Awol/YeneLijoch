import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { CheckCircle2, CircleAlert, Save } from 'lucide-react';
import { useAuth } from '../auth/useAuth.js';
import { LANGUAGES, PERMISSIONS as P } from '../auth/permissions.js';
import { toApiError } from '../services/apiClient.js';
import { Card } from '../components/ui/Card.jsx';
import { Button } from '../components/ui/Button.jsx';
import { FormAlert } from '../components/forms/FormAlert.jsx';
import { TextAreaField } from '../components/forms/MoreFields.jsx';
import { AudioUpload } from '../components/media/AudioUpload.jsx';

const STATUS_STYLE = { DRAFT: 'bg-stone-100 text-ink-muted', IN_REVIEW: 'bg-sky-50 text-sky-800', APPROVED: 'bg-brand-50 text-brand-700', REJECTED: 'bg-red-50 text-berbere-600' };
const label = (code) => LANGUAGES.find((l) => l.code === code);

/** Editable copy of every translatable text in one language. */
function draftFor(story, lang) {
  return {
    story: { title: story.translations[lang]?.title || '', description: story.translations[lang]?.description || '', learningObjectives: story.translations[lang]?.learningObjectives || '' },
    characters: Object.fromEntries(story.characters.map((c) => [c.id, { name: c.translations[lang]?.name || '', description: c.translations[lang]?.description || '', clothingDescription: c.translations[lang]?.clothingDescription || '' }])),
    slides: Object.fromEntries(story.slides.map((s) => [s.id, { text: s.translations[lang]?.text || '', lines: s.dialogue.map((d) => d.translations[lang]?.line || '') }])),
  };
}

const orNull = (v) => (v.trim() ? v.trim() : null);

function Row({ label: rowLabel, source, sourceLang, children }) {
  return (
    <div className="grid gap-3 border-b border-line py-3 last:border-0 md:grid-cols-2">
      <div>
        <div className="text-xs font-extrabold uppercase text-ink-muted">{rowLabel}</div>
        <p lang={sourceLang} className="mt-1 whitespace-pre-wrap text-sm">{source || <span className="italic text-ink-muted">(empty)</span>}</p>
      </div>
      <div>{children}</div>
    </div>
  );
}

export function TranslationsStep({ story, service, onChanged, readOnly }) {
  const { can, admin } = useAuth();
  const source = story.originalLanguage;
  const [lang, setLang] = useState(LANGUAGES.find((l) => l.code !== source).code);
  const [drafts, setDrafts] = useState(() => Object.fromEntries(LANGUAGES.map((l) => [l.code, draftFor(story, l.code)])));
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const [notes, setNotes] = useState('');
  const reviewers = useQuery({ queryKey: ['language-reviewers'], queryFn: service.languageReviewers, enabled: can(P.STORIES_PUBLISH) });
  const report = story.languageReport.languages.find((l) => l.language === lang);
  const d = drafts[lang];
  const set = (fn) => {
    setSaved(false);
    setDrafts({ ...drafts, [lang]: fn(structuredClone(d)) });
  };

  const run = async (fn) => {
    setBusy(true);
    setError(null);
    try {
      await fn();
    } catch (e) {
      const err = toApiError(e);
      setError(err.details?.length ? `${err.message}: ${err.details.map((x) => x.message).join('; ')}` : err.message);
    } finally {
      setBusy(false);
    }
  };

  /** Saves only what changed in this language. */
  const save = () =>
    run(async () => {
      const before = draftFor(story, lang);
      let next = story;
      if (JSON.stringify(before.story) !== JSON.stringify(d.story)) {
        next = await service.update(story.id, { translations: { [lang]: d.story.title.trim() ? { title: d.story.title.trim(), description: orNull(d.story.description), learningObjectives: orNull(d.story.learningObjectives) } : null } });
      }
      for (const c of story.characters) {
        const v = d.characters[c.id];
        if (JSON.stringify(before.characters[c.id]) !== JSON.stringify(v)) {
          next = await service.updateCharacter(story.id, c.id, { translations: { [lang]: v.name.trim() ? { name: v.name.trim(), description: orNull(v.description), clothingDescription: orNull(v.clothingDescription) } : null } });
        }
      }
      for (const s of story.slides) {
        const v = d.slides[s.id];
        if (JSON.stringify(before.slides[s.id]) === JSON.stringify(v)) continue;
        const body = { translations: { [lang]: v.text.trim() ? { text: v.text.trim() } : null } };
        if (s.dialogue.length) {
          // keep every other language's lines, replace this language's
          body.dialogue = s.dialogue.map((dl, i) => ({
            characterId: dl.characterId,
            translations: Object.fromEntries(LANGUAGES.map((l) => [l.code, l.code === lang ? v.lines[i] : dl.translations[l.code]?.line]).filter(([, line]) => line && line.trim()).map(([code, line]) => [code, { line: line.trim() }])),
          }));
        }
        next = await service.updateSlide(story.id, s.id, body);
      }
      onChanged(next);
      setSaved(true);
    });

  const langAction = (action, body) => run(async () => { onChanged(await service.languageAction(story.id, lang, action, body)); setNotes(''); });
  const narration = (slideId) => ({
    onUploaded: (asset) => run(async () => onChanged(await service.setNarration(story.id, slideId, lang, asset.id))),
    onRemove: () => run(async () => onChanged(await service.removeNarration(story.id, slideId, lang))),
  });
  const mine = report.assignedReviewerId ? report.assignedReviewerId === admin.id : true;

  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_320px]">
      <div className="space-y-4">
        <Card className="flex flex-wrap items-center gap-3">
          <span className="text-sm font-bold">Translate from <span lang={source}>{label(source).native}</span> into</span>
          <div role="tablist" aria-label="Target language" className="flex gap-1.5">
            {LANGUAGES.map((l) => (
              <button key={l.code} type="button" role="tab" aria-selected={lang === l.code} onClick={() => { setLang(l.code); setSaved(false); }} className={`rounded-full px-3 py-1 text-sm font-bold ring-2 ${lang === l.code ? 'bg-brand-500 text-white ring-brand-500' : 'ring-line'}`}>
                <span lang={l.code}>{l.native}</span>{l.code === source ? ' (original)' : ''}
              </button>
            ))}
          </div>
        </Card>
        <FormAlert>{error}</FormAlert>

        <Card>
          <h3 className="mb-2 font-extrabold">Story</h3>
          {[['title', 'Title'], ['description', 'Description'], ['learningObjectives', 'Learning objectives']].map(([k, l]) => (
            <Row key={k} label={l} source={story.translations[source]?.[k]} sourceLang={source}>
              <TextAreaField label={`${l} (${label(lang).label})`} lang={lang} rows={k === 'title' ? 1 : 3} disabled={readOnly} value={d.story[k]} onChange={(e) => set((x) => { x.story[k] = e.target.value; return x; })} />
            </Row>
          ))}
        </Card>

        {story.characters.length > 0 && (
          <Card>
            <h3 className="mb-2 font-extrabold">Characters</h3>
            {story.characters.map((c) => (
              <Row key={c.id} label="Name" source={c.translations[source]?.name} sourceLang={source}>
                <TextAreaField label={`Name of ${c.translations[source]?.name || 'character'} (${label(lang).label})`} lang={lang} rows={1} disabled={readOnly} value={d.characters[c.id].name} onChange={(e) => set((x) => { x.characters[c.id].name = e.target.value; return x; })} />
              </Row>
            ))}
          </Card>
        )}

        <Card>
          <h3 className="mb-2 font-extrabold">Slides and narration</h3>
          {story.slides.map((s) => (
            <div key={s.id} className="border-b border-line py-3 last:border-0">
              <Row label={`Slide ${s.position}`} source={s.translations[source]?.text} sourceLang={source}>
                <TextAreaField label={`Slide ${s.position} text (${label(lang).label})`} lang={lang} rows={3} disabled={readOnly} value={d.slides[s.id].text} onChange={(e) => set((x) => { x.slides[s.id].text = e.target.value; return x; })} />
              </Row>
              {s.dialogue.map((dl, i) => (
                <Row key={dl.id} label={`Dialogue ${i + 1}`} source={dl.translations[source]?.line} sourceLang={source}>
                  <TextAreaField label={`Slide ${s.position} dialogue ${i + 1} (${label(lang).label})`} lang={lang} rows={1} disabled={readOnly} value={d.slides[s.id].lines[i]} onChange={(e) => set((x) => { x.slides[s.id].lines[i] = e.target.value; return x; })} />
                </Row>
              ))}
              <div className="mt-2 flex flex-wrap items-center gap-3">
                <span className="text-xs font-extrabold uppercase text-ink-muted">Narration ({label(lang).label})</span>
                <AudioUpload label={`Slide ${s.position} narration`} asset={s.narrations?.[lang]?.audio} disabled={readOnly || busy} {...narration(s.id)} />
                {s.narrations?.[lang]?.timings ? <span className="text-xs font-bold text-brand-700">read-along timings ✓</span> : null}
              </div>
            </div>
          ))}
        </Card>
        {!readOnly && (
          <div className="sticky bottom-4 flex items-center gap-3">
            <Button icon={Save} loading={busy} onClick={save}>Save {label(lang).label} text</Button>
            {saved && <span role="status" className="rounded-full bg-white px-3 py-1 text-sm font-bold text-brand-700 shadow">Saved.</span>}
          </div>
        )}
      </div>

      <div className="space-y-4">
        <Card>
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-extrabold"><span lang={lang}>{label(lang).native}</span> version</h3>
            <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${STATUS_STYLE[report.status] || 'bg-stone-100 text-ink-muted'}`}>{report.status ? report.status.replace('_', ' ').toLowerCase() : 'not started'}</span>
          </div>
          <ul className="mt-3 space-y-1 text-sm">
            <li className="flex items-center gap-2">{report.textComplete ? <CheckCircle2 className="size-4 text-brand-500" /> : <CircleAlert className="size-4 text-berbere-500" />} Text {report.textComplete ? 'complete' : 'incomplete'}</li>
            <li className="flex items-center gap-2">{report.narration.complete ? <CheckCircle2 className="size-4 text-brand-500" /> : <CircleAlert className="size-4 text-amber-500" />} Narration {report.narration.narrated}/{report.narration.total} slides</li>
          </ul>
          {!report.textComplete && report.missing.length > 0 && <p className="mt-2 text-xs text-ink-muted">Missing: {report.missing.slice(0, 6).join(', ')}{report.missing.length > 6 ? '…' : ''}</p>}
          {report.reviewNotes && <div className="mt-3 rounded-xl bg-amber-50 p-3 text-sm text-amber-900"><strong>Reviewer notes:</strong> {report.reviewNotes}</div>}

          {can(P.STORIES_PUBLISH) && report.exists && (
            <label className="mt-4 block text-sm">
              <span className="mb-1 block font-bold">Language Reviewer</span>
              <select aria-label="Assigned reviewer" className="w-full rounded-xl border-2 border-line bg-white px-2 py-2" value={report.assignedReviewerId || ''} onChange={(e) => langAction('assign', { reviewerId: e.target.value || null })}>
                <option value="">Anyone with language review</option>
                {(reviewers.data || []).map((r) => <option key={r.id} value={r.id}>{r.fullName}</option>)}
              </select>
            </label>
          )}
          {can(P.REVIEW_LANGUAGE) && report.status === 'IN_REVIEW' && mine && (
            <TextAreaField className="mt-4" label="Review notes" rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} hint="Required when sending back." />
          )}
          <div className="mt-4 flex flex-wrap gap-2">
            {can(P.STORIES_WRITE) && ['DRAFT', 'REJECTED'].includes(report.status) && <Button disabled={busy} onClick={() => langAction('submit')}>Submit for language review</Button>}
            {can(P.REVIEW_LANGUAGE) && report.status === 'IN_REVIEW' && mine && (
              <>
                <Button disabled={busy} onClick={() => langAction('approve', notes ? { notes } : {})}>Approve</Button>
                <Button variant="secondary" disabled={busy || !notes.trim()} onClick={() => langAction('reject', { notes })}>Send back</Button>
              </>
            )}
          </div>
        </Card>
        <Card>
          <h3 className="font-extrabold">All languages</h3>
          <ul className="mt-2 space-y-1.5 text-sm">
            {story.languageReport.languages.map((l) => (
              <li key={l.language} className="flex items-center justify-between">
                <span lang={l.language}>{label(l.language).native}</span>
                <span className="text-xs font-bold text-ink-muted">{l.complete ? 'complete ✓' : (l.status || 'not started').toLowerCase().replace('_', ' ')}</span>
              </li>
            ))}
          </ul>
          <p className={`mt-3 text-sm font-bold ${story.languageReport.isFullyMultilingual ? 'text-brand-700' : 'text-ink-muted'}`}>
            {story.languageReport.isFullyMultilingual ? 'Fully multilingual: every language approved with narration.' : 'Not fully multilingual yet. Children see only approved languages.'}
          </p>
        </Card>
      </div>
    </div>
  );
}
