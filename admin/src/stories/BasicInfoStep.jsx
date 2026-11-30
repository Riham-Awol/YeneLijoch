import { z } from 'zod';
import { SelectField, TextField } from '../components/forms/TextField.jsx';
import { CheckboxField } from '../components/forms/MoreFields.jsx';
import { TranslationFields } from '../components/forms/TranslationFields.jsx';
import { emptyTranslations, fromTranslationMap, toTranslationInput } from '../components/forms/translationUtils.js';
import { FormCard } from '../library/formKit.jsx';
import { atLeastOneLanguage, useEntityForm } from '../library/formUtils.js';
import { useOptions } from '../library/useLookups.js';
import { ImageUpload } from '../components/media/ImageUpload.jsx';
import { useAuth } from '../auth/useAuth.js';
import { LANGUAGES, PERMISSIONS as P } from '../auth/permissions.js';
import { useState } from 'react';

const FIELDS = ['title', 'description', 'learningObjectives'];
const age = z.string().regex(/^\d{1,2}$/, 'Age').refine((v) => Number(v) >= 2 && Number(v) <= 12, '2–12');
const schema = z
  .object({
    kind: z.string(),
    originalLanguage: z.string(),
    minAge: age,
    maxAge: age,
    isFeatured: z.boolean(),
    communityIds: z.array(z.string()),
    categoryIds: z.array(z.string()).min(1, 'Choose at least one category'),
    translations: atLeastOneLanguage('title', 'title'),
  })
  .refine((v) => Number(v.minAge) <= Number(v.maxAge), { path: ['maxAge'], message: 'Must be at least the minimum age' });

export function BasicInfoStep({ story, onSave, readOnly }) {
  const { can } = useAuth();
  const communities = useOptions('communities');
  const categories = useOptions('categories');
  const [cover, setCover] = useState(story?.cover || null);
  const isNew = !story;
  const f = useEntityForm({
    schema,
    defaultValues: {
      kind: story?.kind || 'FICTION',
      originalLanguage: story?.originalLanguage || 'en',
      minAge: String(story?.minAge ?? 3),
      maxAge: String(story?.maxAge ?? 10),
      isFeatured: story?.isFeatured ?? false,
      communityIds: (story?.communities || []).map((c) => c.id),
      categoryIds: (story?.categories || []).map((c) => c.id),
      translations: story ? fromTranslationMap(story.translations, FIELDS) : emptyTranslations(FIELDS),
    },
    onSubmit: onSave,
    toBody: (v) => ({
      kind: v.kind,
      originalLanguage: v.originalLanguage,
      minAge: Number(v.minAge),
      maxAge: Number(v.maxAge),
      ...(can(P.STORIES_PUBLISH) ? { isFeatured: v.isFeatured } : {}),
      communityIds: v.communityIds,
      categoryIds: v.categoryIds,
      coverAssetId: cover?.id ?? null,
      translations: toTranslationInput(v.translations, 'title', { editing: !isNew }),
    }),
  });
  const e = f.formState.errors;
  return (
    <FormCard onSubmit={f.submit} formError={f.formError} isSubmitting={f.formState.isSubmitting} readOnly={readOnly} submitLabel={isNew ? 'Create story' : 'Save basic information'}>
      <TranslationFields
        register={f.register}
        errors={e}
        watch={f.watch}
        fields={[
          { name: 'title', label: 'Title' },
          { name: 'description', label: 'Description', multiline: true, rows: 3 },
          { name: 'learningObjectives', label: 'Learning objectives', multiline: true, rows: 3, hint: 'One objective per line.' },
        ]}
      />
      <ImageUpload label="Cover illustration" purpose="STORY_COVER" asset={cover} onUploaded={setCover} disabled={readOnly} hint="Use the story's own illustration. Never use stock or unrelated pictures." />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <SelectField label="Type of story" options={[{ value: 'FICTION', label: 'Fiction' }, { value: 'FOLKTALE', label: 'Folktale (retold)' }, { value: 'NONFICTION', label: 'Non-fiction' }]} {...f.register('kind')} />
        <SelectField label="Written first in" options={LANGUAGES.map((l) => ({ value: l.code, label: l.label }))} {...f.register('originalLanguage')} />
        <TextField label="Youngest age" inputMode="numeric" error={e.minAge?.message} {...f.register('minAge')} />
        <TextField label="Oldest age" inputMode="numeric" error={e.maxAge?.message} {...f.register('maxAge')} />
      </div>
      <fieldset className="rounded-2xl border-2 border-line p-4">
        <legend className="px-1 text-sm font-extrabold">Cultural communities</legend>
        <p className="mb-2 text-sm text-ink-muted">Leave empty for stories about traditions shared by many communities.</p>
        <div className="grid gap-2 sm:grid-cols-3">
          {communities.options.map((c) => (
            <label key={c.value} className="flex items-center gap-2 text-sm"><input type="checkbox" value={c.value} className="size-4 accent-brand-500" {...f.register('communityIds')} />{c.label}</label>
          ))}
        </div>
      </fieldset>
      <fieldset className="rounded-2xl border-2 border-line p-4">
        <legend className="px-1 text-sm font-extrabold">Categories</legend>
        <div className="grid gap-2 sm:grid-cols-2">
          {categories.options.map((c) => (
            <label key={c.value} className="flex items-center gap-2 text-sm"><input type="checkbox" value={c.value} className="size-4 accent-brand-500" {...f.register('categoryIds')} />{c.label}</label>
          ))}
        </div>
        {e.categoryIds?.message && <p className="mt-2 text-sm font-semibold text-berbere-600">{e.categoryIds.message}</p>}
      </fieldset>
      {can(P.STORIES_PUBLISH) && <CheckboxField label="Feature this story" hint="Featured stories appear first in the app." {...f.register('isFeatured')} />}
    </FormCard>
  );
}
