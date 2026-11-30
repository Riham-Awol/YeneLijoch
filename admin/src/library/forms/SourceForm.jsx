import { z } from 'zod';
import { SelectField, TextField } from '../../components/forms/TextField.jsx';
import { TextAreaField } from '../../components/forms/MoreFields.jsx';
import { FormCard } from '../formKit.jsx';
import { SOURCE_TYPES } from '../constants.js';
import { numOrNull, strOrNull, useEntityForm } from '../formUtils.js';

const schema = z.object({
  title: z.string().trim().min(2, 'Title is required'),
  author: z.string(),
  publisher: z.string(),
  url: z.string().trim().refine((v) => v === '' || /^https?:\/\/\S+$/.test(v), 'Enter a full URL starting with https://'),
  publishedYear: z.string().refine((v) => v === '' || /^\d{4}$/.test(v), 'Four-digit year'),
  sourceType: z.string(),
  accessedAt: z.string(),
  notes: z.string(),
});

export function SourceForm({ item, onSubmit, readOnly }) {
  const f = useEntityForm({
    schema,
    defaultValues: {
      title: item?.title || '',
      author: item?.author || '',
      publisher: item?.publisher || '',
      url: item?.url || '',
      publishedYear: item?.publishedYear ? String(item.publishedYear) : '',
      sourceType: item?.sourceType || 'BOOK',
      accessedAt: item?.accessedAt || '',
      notes: item?.notes || '',
    },
    onSubmit,
    toBody: (v) => ({
      title: v.title.trim(),
      author: strOrNull(v.author),
      publisher: strOrNull(v.publisher),
      url: strOrNull(v.url),
      publishedYear: numOrNull(v.publishedYear),
      sourceType: v.sourceType,
      accessedAt: strOrNull(v.accessedAt),
      notes: strOrNull(v.notes),
    }),
  });
  const e = f.formState.errors;
  return (
    <FormCard onSubmit={f.submit} formError={f.formError} isSubmitting={f.formState.isSubmitting} readOnly={readOnly}>
      <TextField label="Title" error={e.title?.message} {...f.register('title')} />
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField label="Author" {...f.register('author')} />
        <TextField label="Publisher / organisation" {...f.register('publisher')} />
        <SelectField label="Type" options={SOURCE_TYPES} {...f.register('sourceType')} />
        <TextField label="Year published" inputMode="numeric" error={e.publishedYear?.message} {...f.register('publishedYear')} />
        <TextField label="Link" type="url" error={e.url?.message} {...f.register('url')} />
        <TextField label="Date accessed" type="date" {...f.register('accessedAt')} />
      </div>
      <TextAreaField label="Notes for reviewers" rows={3} {...f.register('notes')} />
    </FormCard>
  );
}
