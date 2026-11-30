import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { LANGUAGES } from '../auth/permissions.js';
import { toApiError } from '../services/apiClient.js';
import { Button } from '../components/ui/Button.jsx';
import { SelectField, TextField } from '../components/forms/TextField.jsx';
import { ImageUpload } from '../components/media/ImageUpload.jsx';
import { AudioUpload } from '../components/media/AudioUpload.jsx';
import { QUESTION_TYPES } from './constants.js';
import { newOption, toBody, toDraft } from './questionDraft.js';

function OptionTexts({ value, onChange, label }) {
  return (
    <div className="grid flex-1 gap-2 sm:grid-cols-3">
      {LANGUAGES.map((l) => (
        <TextField key={l.code} lang={l.code} label={`${label} (${l.label})`} value={value[l.code]} onChange={(e) => onChange({ ...value, [l.code]: e.target.value })} />
      ))}
    </div>
  );
}

/** Add or edit one quiz question with its answers. onSave(body) returns a promise. */
export function QuestionEditor({ question, hasStory, onSave, onCancel }) {
  const [d, setD] = useState(() => toDraft(question));
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);
  const set = (patch) => setD((x) => ({ ...x, ...patch }));
  const setOption = (i, patch) => setD((x) => ({ ...x, options: x.options.map((o, k) => (k === i ? { ...o, ...patch } : o)) }));
  const matching = d.type === 'MATCHING';

  const changeType = (type) => {
    if (type === 'MATCHING' && !d.options.every((o) => o.side)) {
      set({ type, options: [0, 1].flatMap((k) => [newOption({ side: 'LEFT', matchKey: `p${k}` }), newOption({ side: 'RIGHT', matchKey: `p${k}` })]) });
    } else if (type !== 'MATCHING' && d.type === 'MATCHING') {
      set({ type, options: [newOption({ isCorrect: true }), newOption()] });
    } else set({ type });
  };

  const save = async () => {
    setSaving(true);
    setError(null);
    try {
      await onSave(toBody(d, question));
    } catch (e) {
      const err = toApiError(e);
      setError(err.details?.length ? `${err.message}: ${err.details.map((x) => `${x.field}: ${x.message}`).join('; ')}` : err.message);
      setSaving(false);
    }
  };

  const pairs = [];
  if (matching) for (let i = 0; i < d.options.length; i += 2) pairs.push(i);

  return (
    <div className="space-y-4 rounded-2xl border-2 border-brand-500 bg-white p-4" aria-label="Question editor">
      <div className="grid gap-4 sm:grid-cols-3">
        <SelectField label="Question type" value={d.type} onChange={(e) => changeType(e.target.value)} options={QUESTION_TYPES.filter((t) => hasStory || t.value !== 'STORY_COMPREHENSION')} />
        <TextField label="From age" inputMode="numeric" value={d.minAge} onChange={(e) => set({ minAge: e.target.value })} hint="Younger children skip this question." />
      </div>

      <fieldset className="rounded-2xl border-2 border-line p-3">
        <legend className="px-1 text-sm font-extrabold">The question</legend>
        <div className="space-y-3">
          {LANGUAGES.map((l) => (
            <div key={l.code} className="grid gap-2 sm:grid-cols-[1fr_1fr_auto]" lang={l.code}>
              <TextField label={`Question (${l.label})`} value={d.prompt[l.code]} onChange={(e) => set({ prompt: { ...d.prompt, [l.code]: e.target.value } })} />
              <TextField label={`Kind explanation after answering (${l.label})`} value={d.explanation[l.code]} onChange={(e) => set({ explanation: { ...d.explanation, [l.code]: e.target.value } })} />
              <div className="self-end">
                <AudioUpload label={`Question read aloud (${l.label})`} purpose="ACTIVITY" asset={d.promptAudio[l.code]} onUploaded={(a) => set({ promptAudio: { ...d.promptAudio, [l.code]: a } })} onRemove={() => set({ promptAudio: { ...d.promptAudio, [l.code]: null } })} />
              </div>
            </div>
          ))}
        </div>
        <p className="mt-2 text-xs text-ink-muted">Children aged 3–5 often cannot read yet: a recording of the question read aloud helps them.</p>
      </fieldset>

      <div className="grid gap-4 sm:grid-cols-2">
        <ImageUpload label="Question picture (optional)" purpose="ACTIVITY" asset={d.image} onUploaded={(a) => set({ image: a, imageAssetId: a.id })} />
        {d.type === 'AUDIO_CHOICE' && (
          <div>
            <div className="mb-1.5 text-sm font-bold">Sound to identify</div>
            <AudioUpload label="Sound to identify" purpose="ACTIVITY" asset={d.audio} onUploaded={(a) => set({ audio: a, audioAssetId: a.id })} onRemove={() => set({ audio: null, audioAssetId: null })} />
            <p className="mt-1 text-xs text-ink-muted">Use a real recording, e.g. of the instrument itself.</p>
          </div>
        )}
      </div>
      {d.image && <Button variant="ghost" icon={Trash2} onClick={() => set({ image: null, imageAssetId: null })}>Remove question picture</Button>}

      {d.type === 'TRUE_FALSE' && (
        <fieldset>
          <legend className="mb-2 text-sm font-bold">The correct answer</legend>
          <div className="flex gap-4">
            {[true, false].map((v) => (
              <label key={String(v)} className="flex items-center gap-2 font-semibold">
                <input type="radio" name="answerTrue" checked={d.answerTrue === v} onChange={() => set({ answerTrue: v })} /> {v ? 'True' : 'False'}
              </label>
            ))}
          </div>
        </fieldset>
      )}

      {!matching && d.type !== 'TRUE_FALSE' && (
        <fieldset className="space-y-3">
          <legend className="mb-2 text-sm font-bold">Answers (choose the correct one)</legend>
          {d.options.map((o, i) => (
            <div key={o.id ?? `new-${i}`} className="flex flex-wrap items-start gap-3 rounded-xl bg-cream/60 p-3">
              <label className="mt-8 flex items-center gap-1 text-sm font-bold">
                <input type="radio" name="correct" aria-label={`Answer ${i + 1} is correct`} checked={o.isCorrect} onChange={() => setD((x) => ({ ...x, options: x.options.map((y, k) => ({ ...y, isCorrect: k === i })) }))} /> Correct
              </label>
              {d.type !== 'PICTURE_CHOICE' && <OptionTexts label={`Answer ${i + 1}`} value={o.text} onChange={(text) => setOption(i, { text })} />}
              <div className="w-40">
                <ImageUpload label={`Answer ${i + 1} picture`} purpose="ACTIVITY" aspect="aspect-square" asset={o.image} onUploaded={(a) => setOption(i, { image: a, imageAssetId: a.id })} />
              </div>
              <Button variant="ghost" icon={Trash2} aria-label={`Remove answer ${i + 1}`} disabled={d.options.length <= 2} onClick={() => setD((x) => ({ ...x, options: x.options.filter((_, k) => k !== i) }))} />
            </div>
          ))}
          {d.options.length < 6 && <Button variant="secondary" icon={Plus} onClick={() => set({ options: [...d.options, newOption()] })}>Add answer</Button>}
        </fieldset>
      )}

      {matching && (
        <fieldset className="space-y-3">
          <legend className="mb-2 text-sm font-bold">Pairs (each left card matches the right card next to it)</legend>
          {pairs.map((i, n) => (
            <div key={d.options[i].id ?? `pair-${n}`} className="grid gap-3 rounded-xl bg-cream/60 p-3 lg:grid-cols-2">
              {[i, i + 1].map((k) => (
                <div key={k} className="flex flex-wrap items-start gap-2">
                  <OptionTexts label={`Pair ${n + 1} ${d.options[k].side === 'LEFT' ? 'left' : 'right'}`} value={d.options[k].text} onChange={(text) => setOption(k, { text })} />
                  <div className="w-32">
                    <ImageUpload label={`Pair ${n + 1} ${d.options[k].side === 'LEFT' ? 'left' : 'right'} picture`} purpose="ACTIVITY" aspect="aspect-square" asset={d.options[k].image} onUploaded={(a) => setOption(k, { image: a, imageAssetId: a.id })} />
                  </div>
                </div>
              ))}
              <Button variant="ghost" icon={Trash2} aria-label={`Remove pair ${n + 1}`} disabled={pairs.length <= 2} onClick={() => setD((x) => ({ ...x, options: x.options.filter((_, k) => k !== i && k !== i + 1) }))}>Remove pair</Button>
            </div>
          ))}
          {pairs.length < 6 && (
            <Button variant="secondary" icon={Plus} onClick={() => { const key = `p${Date.now()}`; set({ options: [...d.options, newOption({ side: 'LEFT', matchKey: key }), newOption({ side: 'RIGHT', matchKey: key })] }); }}>Add pair</Button>
          )}
        </fieldset>
      )}

      {error && <p role="alert" className="text-sm font-semibold text-berbere-600">{error}</p>}
      <div className="flex gap-2">
        <Button loading={saving} onClick={save}>Save question</Button>
        <Button variant="ghost" onClick={onCancel}>Cancel</Button>
      </div>
    </div>
  );
}
