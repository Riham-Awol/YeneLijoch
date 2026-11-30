import { useState } from 'react';
import { z } from 'zod';
import { SelectField, TextField } from '../components/forms/TextField.jsx';
import { TranslationFields } from '../components/forms/TranslationFields.jsx';
import { emptyTranslations, fromTranslationMap, toTranslationInput } from '../components/forms/translationUtils.js';
import { ImageUpload } from '../components/media/ImageUpload.jsx';
import { AudioUpload } from '../components/media/AudioUpload.jsx';
import { LANGUAGES } from '../auth/permissions.js';
import { FormCard } from '../library/formKit.jsx';
import { atLeastOneLanguage, useEntityForm } from '../library/formUtils.js';
import { useOptions } from '../library/useLookups.js';
import { useStoryOptions } from './useStoryOptions.js';

const FIELDS = ['word', 'transliteration', 'definition', 'example', 'pronunciationAssetId'];
const age = z.string().regex(/^\d{1,2}$/, 'Age').refine((v) => Number(v) >= 3 && Number(v) <= 10, '3–10');
const schema = z
  .object({
    imageAssetId: z.string(),
    storyId: z.string(),
    communityId: z.string(),
    minAge: age,
    maxAge: age,
    translations: atLeastOneLanguage('word', 'word').refine(
      (t) => ['en', 'am', 'om'].every((l) => !(t?.[l]?.word || '').trim() || (t?.[l]?.definition || '').trim()),
      'Every language with a word also needs a definition',
    ),
  })
  .refine((v) => Number(v.minAge) <= Number(v.maxAge), { path: ['maxAge'], message: 'Must be at least the minimum age' });

/** A vocabulary word: picture, the word in each language, definition, example and pronunciation. */
export function VocabularyForm({ item, onSubmit, readOnly, isNew }) {
  const communities = useOptions('communities');
  const stories = useStoryOptions();
  const f = useEntityForm({
    schema,
    defaultValues: {
      imageAssetId: item?.imageAssetId || '',
      storyId: item?.storyId || '',
      communityId: item?.communityId || '',
      minAge: String(item?.minAge ?? 3),
      maxAge: String(item?.maxAge ?? 10),
      translations: item ? fromTranslationMap(item.translations, FIELDS) : emptyTranslations(FIELDS),
    },
    onSubmit,
    toBody: (v) => ({
      imageAssetId: v.imageAssetId || null,
      storyId: v.storyId || null,
      communityId: v.communityId || null,
      minAge: Number(v.minAge),
      maxAge: Number(v.maxAge),
      translations: toTranslationInput(v.translations, 'word', { editing: !isNew }),
    }),
  });
  const e = f.formState.errors;
  // Uploaded files are shown from the saved item, or from what was just uploaded in this form.
  const [uploaded, setUploaded] = useState({});
  const remember = (key, asset) => setUploaded((u) => ({ ...u, [key]: asset }));
  const image = uploaded.image !== undefined ? uploaded.image : item?.image;
  return (
    <FormCard onSubmit={f.submit} formError={f.formError} isSubmitting={f.formState.isSubmitting} readOnly={readOnly}>
      <ImageUpload label="Picture" purpose="VOCABULARY" aspect="aspect-square max-w-60" asset={image} disabled={readOnly} hint="A clear picture of the thing itself." onUploaded={(a) => { remember('image', a); f.setValue('imageAssetId', a.id, { shouldDirty: true }); }} />
      <div className="grid gap-4 sm:grid-cols-2">
        <SelectField label="From the story" options={[{ value: '', label: 'Not linked to a story' }, ...stories.options]} {...f.register('storyId')} />
        <SelectField label="Community" options={[{ value: '', label: 'Shared by many communities' }, ...communities.options]} {...f.register('communityId')} />
        <TextField label="Youngest age" inputMode="numeric" error={e.minAge?.message} {...f.register('minAge')} />
        <TextField label="Oldest age" inputMode="numeric" error={e.maxAge?.message} {...f.register('maxAge')} />
      </div>
      <TranslationFields
        register={f.register}
        errors={e}
        watch={f.watch}
        legend="The word in each language"
        fields={[
          { name: 'word', label: 'Word' },
          { name: 'transliteration', label: 'Latin spelling', hint: 'For Amharic words, e.g. "jebena". Optional.' },
          { name: 'definition', label: 'What it means', multiline: true, rows: 2, hint: 'One short sentence a child can understand.' },
          { name: 'example', label: 'Example sentence', multiline: true, rows: 2 },
        ]}
      />
      {e.translations?.message && <p role="alert" className="text-sm font-semibold text-berbere-600">{e.translations.message}</p>}
      <fieldset className="rounded-2xl border-2 border-line p-4">
        <legend className="px-1 text-sm font-extrabold">Pronunciation (recorded by a fluent speaker)</legend>
        <div className="space-y-3">
          {LANGUAGES.map((l) => {
            const key = `audio-${l.code}`;
            const asset = uploaded[key] !== undefined ? uploaded[key] : item?.pronunciation?.[l.code];
            return (
              <div key={l.code} className="flex flex-wrap items-center gap-3">
                <span className="w-28 text-sm font-bold" lang={l.code}>{l.native}</span>
                <AudioUpload
                  label={`${l.label} pronunciation`}
                  purpose="VOCABULARY"
                  asset={asset}
                  disabled={readOnly}
                  onUploaded={(a) => { remember(key, a); f.setValue(`translations.${l.code}.pronunciationAssetId`, a.id, { shouldDirty: true }); }}
                  onRemove={() => { remember(key, null); f.setValue(`translations.${l.code}.pronunciationAssetId`, '', { shouldDirty: true }); }}
                />
              </div>
            );
          })}
        </div>
        <p className="mt-2 text-xs text-ink-muted">Save the word in a language before its recording is kept. Never use computer-generated speech here.</p>
      </fieldset>
    </FormCard>
  );
}
