import { z } from 'zod';
import { SelectField, TextField } from '../../components/forms/TextField.jsx';
import { TranslationFields } from '../../components/forms/TranslationFields.jsx';
import { emptyTranslations, fromTranslationMap, toTranslationInput } from '../../components/forms/translationUtils.js';
import { FormCard } from '../formKit.jsx';
import { atLeastOneLanguage, useEntityForm, sourcesToBody } from '../formUtils.js';
import { useOptions } from '../useLookups.js';
import { SourceLinksField } from './SourceLinksField.jsx';

const FIELDS = ['title', 'body'];
const age = z.string().regex(/^\d{1,2}$/, 'Age').refine((v) => Number(v) >= 2 && Number(v) <= 12, '2–12');
const schema = z
  .object({
    communityId: z.string(),
    categoryId: z.string().min(1, 'Choose a category'),
    minAge: age,
    maxAge: age,
    translations: atLeastOneLanguage('title', 'title').refine(
      (t) => ['en', 'am', 'om'].every((l) => !(t?.[l]?.title || '').trim() || (t?.[l]?.body || '').trim()),
      'Every language with a title also needs the fact text',
    ),
    sources: z.array(z.object({ sourceId: z.string(), citation: z.string().nullable().optional() })),
  })
  .refine((v) => Number(v.minAge) <= Number(v.maxAge), { path: ['maxAge'], message: 'Must be at least the minimum age' });

export function FactForm({ item, onSubmit, readOnly, isNew }) {
  const communities = useOptions('communities');
  const categories = useOptions('categories');
  const f = useEntityForm({
    schema,
    defaultValues: {
      communityId: item?.communityId || '',
      categoryId: item?.categoryId || '',
      minAge: String(item?.minAge ?? 3),
      maxAge: String(item?.maxAge ?? 10),
      translations: item ? fromTranslationMap(item.translations, FIELDS) : emptyTranslations(FIELDS),
      sources: (item?.sources || []).map((s) => ({ sourceId: s.sourceId, citation: s.citation || '' })),
    },
    onSubmit,
    toBody: (v) => ({
      communityId: v.communityId || null,
      categoryId: v.categoryId,
      minAge: Number(v.minAge),
      maxAge: Number(v.maxAge),
      translations: toTranslationInput(v.translations, 'title', { editing: !isNew }),
      sources: sourcesToBody(v.sources),
    }),
  });
  const e = f.formState.errors;
  return (
    <FormCard onSubmit={f.submit} formError={f.formError} isSubmitting={f.formState.isSubmitting} readOnly={readOnly}>
      <div className="grid gap-4 sm:grid-cols-2">
        <SelectField label="Community" options={[{ value: '', label: 'Shared by many communities' }, ...communities.options]} {...f.register('communityId')} />
        <SelectField label="Category" options={[{ value: '', label: 'Choose…' }, ...categories.options]} error={e.categoryId?.message} {...f.register('categoryId')} />
        <TextField label="Youngest age" inputMode="numeric" error={e.minAge?.message} {...f.register('minAge')} />
        <TextField label="Oldest age" inputMode="numeric" error={e.maxAge?.message} {...f.register('maxAge')} />
      </div>
      <TranslationFields
        register={f.register}
        errors={e}
        watch={f.watch}
        fields={[{ name: 'title', label: 'Title' }, { name: 'body', label: 'Fact text', multiline: true, rows: 4, hint: 'One or two short sentences a child can understand.' }]}
      />
      <SourceLinksField control={f.control} register={f.register} errors={e} />
    </FormCard>
  );
}
