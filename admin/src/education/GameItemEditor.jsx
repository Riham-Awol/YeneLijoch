import { useState } from 'react';
import { LANGUAGES } from '../auth/permissions.js';
import { toApiError } from '../services/apiClient.js';
import { Button } from '../components/ui/Button.jsx';
import { SelectField, TextField } from '../components/forms/TextField.jsx';
import { ImageUpload } from '../components/media/ImageUpload.jsx';
import { AudioUpload } from '../components/media/AudioUpload.jsx';

/** Add or edit one game card, picture, sound or (for sorting games) group. */
export function GameItemEditor({ game, item, kind = item?.kind ?? 'ITEM', onSave, onCancel }) {
  const [d, setD] = useState(() => ({
    kind,
    groupKey: item?.groupKey ?? '',
    image: item?.image ?? null,
    audio: item?.audio ?? null,
    label: Object.fromEntries(LANGUAGES.map((l) => [l.code, item?.translations?.[l.code]?.label ?? ''])),
  }));
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);
  const set = (patch) => setD((x) => ({ ...x, ...patch }));
  const groups = game.items.filter((i) => i.kind === 'GROUP');
  const isGroup = d.kind === 'GROUP';

  const save = async () => {
    setSaving(true);
    setError(null);
    const translations = {};
    for (const { code } of LANGUAGES) {
      if (d.label[code].trim()) translations[code] = { label: d.label[code].trim() };
      else if (item?.translations?.[code]) translations[code] = null;
    }
    try {
      await onSave({
        ...(item ? {} : { kind: d.kind }),
        groupKey: d.groupKey.trim() || null,
        imageAssetId: d.image?.id ?? null,
        audioAssetId: game.type === 'LISTENING' ? (d.audio?.id ?? null) : null,
        translations,
      });
    } catch (e) {
      const err = toApiError(e);
      setError(err.details?.length ? `${err.message}: ${err.details.map((x) => x.message).join('; ')}` : err.message);
      setSaving(false);
    }
  };

  const labelName = isGroup ? 'Group name' : game.type === 'CULTURAL_MATCHING' ? 'Word' : 'Label (optional)';
  return (
    <div className="space-y-4 rounded-2xl border-2 border-brand-500 bg-white p-4" aria-label={isGroup ? 'Group editor' : 'Picture editor'}>
      {isGroup ? (
        <TextField label="Group key" value={d.groupKey} onChange={(e) => set({ groupKey: e.target.value })} hint="A short id like coffee or new-year. Pictures use it to say which group they belong to." />
      ) : (
        <div className="grid gap-4 sm:grid-cols-[200px_1fr]">
          <ImageUpload label="Picture" purpose="ACTIVITY" aspect="aspect-square" asset={d.image} onUploaded={(a) => set({ image: a })} />
          <div className="space-y-3">
            {game.type === 'PICTURE_SORTING' && (
              <SelectField label="Belongs to group" value={d.groupKey} onChange={(e) => set({ groupKey: e.target.value })} options={[{ value: '', label: 'Choose…' }, ...groups.map((g) => ({ value: g.groupKey, label: g.translations.en?.label || g.groupKey }))]} />
            )}
            {game.type === 'LISTENING' && (
              <div>
                <div className="mb-1.5 text-sm font-bold">Sound</div>
                <AudioUpload label="Sound" purpose="ACTIVITY" asset={d.audio} onUploaded={(a) => set({ audio: a })} onRemove={() => set({ audio: null })} />
                <p className="mt-1 text-xs text-ink-muted">A real recording of this thing (e.g. the instrument being played).</p>
              </div>
            )}
          </div>
        </div>
      )}
      <div className="grid gap-2 sm:grid-cols-3">
        {LANGUAGES.map((l) => (
          <TextField key={l.code} lang={l.code} label={`${labelName} (${l.label})`} value={d.label[l.code]} onChange={(e) => set({ label: { ...d.label, [l.code]: e.target.value } })} />
        ))}
      </div>
      {error && <p role="alert" className="text-sm font-semibold text-berbere-600">{error}</p>}
      <div className="flex gap-2">
        <Button loading={saving} onClick={save}>{isGroup ? 'Save group' : 'Save picture'}</Button>
        <Button variant="ghost" onClick={onCancel}>Cancel</Button>
      </div>
    </div>
  );
}
