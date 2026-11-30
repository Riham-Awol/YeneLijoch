import { useState } from 'react';
import { z } from 'zod';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { pickText } from '../auth/permissions.js';
import { Card } from '../components/ui/Card.jsx';
import { Button } from '../components/ui/Button.jsx';
import { CheckboxField, TextAreaField } from '../components/forms/MoreFields.jsx';
import { TranslationFields } from '../components/forms/TranslationFields.jsx';
import { emptyTranslations, fromTranslationMap, toTranslationInput } from '../components/forms/translationUtils.js';
import { FormCard } from '../library/formKit.jsx';
import { atLeastOneLanguage, useEntityForm } from '../library/formUtils.js';
import { ImageUpload } from '../components/media/ImageUpload.jsx';
import { Tag } from '../components/data/ContentStatusBadge.jsx';

const FIELDS = ['name', 'description', 'clothingDescription'];
const schema = z.object({ isFictional: z.boolean(), visualNotes: z.string(), translations: atLeastOneLanguage('name', 'name') });

function CharacterForm({ character, onSave, onCancel, readOnly }) {
  const [reference, setReference] = useState(character?.reference || null);
  const f = useEntityForm({
    schema,
    defaultValues: {
      isFictional: character?.isFictional ?? true,
      visualNotes: character?.visualNotes || '',
      translations: character ? fromTranslationMap(character.translations, FIELDS) : emptyTranslations(FIELDS),
    },
    onSubmit: onSave,
    toBody: (v) => ({ isFictional: v.isFictional, visualNotes: v.visualNotes.trim() || null, referenceAssetId: reference?.id ?? null, translations: toTranslationInput(v.translations, 'name', { editing: !!character }) }),
  });
  return (
    <FormCard onSubmit={f.submit} formError={f.formError} isSubmitting={f.formState.isSubmitting} readOnly={readOnly} submitLabel={character ? 'Save character' : 'Add character'}>
      <div className="grid gap-5 lg:grid-cols-[1fr_260px]">
        <div className="space-y-5">
          <TranslationFields
            register={f.register}
            errors={f.formState.errors}
            watch={f.watch}
            fields={[{ name: 'name', label: 'Name' }, { name: 'description', label: 'Who they are', multiline: true, rows: 2 }, { name: 'clothingDescription', label: 'Clothing', multiline: true, rows: 2 }]}
          />
          <TextAreaField label="Visual consistency notes (for illustrators)" rows={3} hint="Face, hair, colours, height — what must look the same on every slide." {...f.register('visualNotes')} />
          <CheckboxField label="Fictional character" hint="Untick only for a real historical person. Facts about real people must be referenced." {...f.register('isFictional')} />
        </div>
        <ImageUpload label="Character reference image" purpose="CHARACTER_REFERENCE" asset={reference} onUploaded={setReference} disabled={readOnly} aspect="aspect-square" />
      </div>
      {onCancel && <Button type="button" variant="ghost" onClick={onCancel}>Cancel</Button>}
    </FormCard>
  );
}

export function CharactersStep({ story, service, onChanged, readOnly }) {
  const [editing, setEditing] = useState(null); // character id | 'new' | null
  const [error, setError] = useState(null);

  const save = (character) => async (body) => {
    const next = character ? await service.updateCharacter(story.id, character.id, body) : await service.addCharacter(story.id, body);
    onChanged(next);
    setEditing(null);
  };

  return (
    <div className="space-y-4">
      <p className="text-sm text-ink-muted">Characters are reused on every slide, so illustrators can keep them looking the same.</p>
      {error && <div role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-berbere-600">{error}</div>}
      {story.characters.map((c) =>
        editing === c.id ? (
          <CharacterForm key={c.id} character={c} onSave={save(c)} onCancel={() => setEditing(null)} readOnly={readOnly} />
        ) : (
          <Card key={c.id} className="flex items-center gap-4">
            {c.reference ? <img src={c.reference.variants?.['480']?.url || c.reference.url} alt="" className="size-16 rounded-xl object-cover" /> : <div className="size-16 rounded-xl bg-stone-100" />}
            <div className="min-w-0 flex-1">
              <div className="font-extrabold">{pickText(c.translations)} {!c.isFictional && <Tag tone="warn">historical person</Tag>}</div>
              <div className="truncate text-sm text-ink-muted">{pickText(c.translations, 'clothingDescription') === '—' ? 'No clothing description yet' : pickText(c.translations, 'clothingDescription')}</div>
            </div>
            {!readOnly && (
              <>
                <Button variant="secondary" icon={Pencil} onClick={() => setEditing(c.id)}>Edit</Button>
                <Button
                  variant="ghost"
                  icon={Trash2}
                  aria-label={`Delete ${pickText(c.translations)}`}
                  onClick={async () => {
                    setError(null);
                    try {
                      onChanged(await service.deleteCharacter(story.id, c.id));
                    } catch (e) {
                      setError(e.response?.data?.error?.message || 'Could not delete');
                    }
                  }}
                />
              </>
            )}
          </Card>
        ),
      )}
      {editing === 'new' ? (
        <CharacterForm onSave={save(null)} onCancel={() => setEditing(null)} readOnly={readOnly} />
      ) : (
        !readOnly && <Button icon={Plus} onClick={() => setEditing('new')}>Add character</Button>
      )}
    </div>
  );
}
