import { z } from 'zod';
import { TextField } from '../../components/forms/TextField.jsx';
import { TranslationFields } from '../../components/forms/TranslationFields.jsx';
import { emptyTranslations, fromTranslationMap, toTranslationInput } from '../../components/forms/translationUtils.js';
import { FormCard } from '../formKit.jsx';
import { atLeastOneLanguage, optionalSlug, useEntityForm } from '../formUtils.js';

const FIELDS = ['name', 'description'];
const schema = z.object({ slug: optionalSlug, translations: atLeastOneLanguage('name', 'name') });

export function RegionForm({ item, onSubmit, readOnly, isNew }) {
  const f = useEntityForm({
    schema,
    defaultValues: { slug: item?.slug || '', translations: item ? fromTranslationMap(item.translations, FIELDS) : emptyTranslations(FIELDS) },
    onSubmit,
    toBody: (v) => ({ ...(v.slug ? { slug: v.slug } : {}), translations: toTranslationInput(v.translations, 'name', { editing: !isNew }) }),
  });
  return (
    <FormCard onSubmit={f.submit} formError={f.formError} isSubmitting={f.formState.isSubmitting} readOnly={readOnly}>
      <TranslationFields register={f.register} errors={f.formState.errors} watch={f.watch} fields={[{ name: 'name', label: 'Name' }, { name: 'description', label: 'Description', multiline: true }]} />
      <TextField label="Slug (URL name)" hint="Leave empty to create it from the English name." error={f.formState.errors.slug?.message} {...f.register('slug')} />
    </FormCard>
  );
}
