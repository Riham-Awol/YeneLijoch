import { z } from 'zod';
import { SelectField, TextField } from '../../components/forms/TextField.jsx';
import { TranslationFields } from '../../components/forms/TranslationFields.jsx';
import { emptyTranslations, fromTranslationMap, toTranslationInput } from '../../components/forms/translationUtils.js';
import { FormCard } from '../formKit.jsx';
import { CATEGORY_ICONS } from '../constants.js';
import { atLeastOneLanguage, optionalSlug, useEntityForm } from '../formUtils.js';

const FIELDS = ['name', 'description'];
const schema = z.object({
  slug: optionalSlug,
  sortOrder: z.string().regex(/^\d{1,4}$/, 'Whole number'),
  iconKey: z.string().min(1),
  colorHex: z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Use a colour like #1F8A5B'),
  translations: atLeastOneLanguage('name', 'name'),
});

export function CategoryForm({ item, onSubmit, readOnly, isNew }) {
  const f = useEntityForm({
    schema,
    defaultValues: {
      slug: item?.slug || '',
      sortOrder: String(item?.sortOrder ?? 0),
      iconKey: item?.iconKey || 'introduction',
      colorHex: item?.colorHex || '#1F8A5B',
      translations: item ? fromTranslationMap(item.translations, FIELDS) : emptyTranslations(FIELDS),
    },
    onSubmit,
    toBody: (v) => ({ ...(v.slug ? { slug: v.slug } : {}), sortOrder: Number(v.sortOrder), iconKey: v.iconKey, colorHex: v.colorHex, translations: toTranslationInput(v.translations, 'name', { editing: !isNew }) }),
  });
  const e = f.formState.errors;
  return (
    <FormCard onSubmit={f.submit} formError={f.formError} isSubmitting={f.formState.isSubmitting} readOnly={readOnly}>
      <TranslationFields register={f.register} errors={e} watch={f.watch} fields={[{ name: 'name', label: 'Name' }, { name: 'description', label: 'Description', multiline: true }]} />
      <div className="grid gap-4 sm:grid-cols-3">
        <TextField label="Display order" inputMode="numeric" hint="Lower numbers appear first." error={e.sortOrder?.message} {...f.register('sortOrder')} />
        <SelectField label="Icon" options={CATEGORY_ICONS} {...f.register('iconKey')} />
        <div>
          <TextField label="Colour" error={e.colorHex?.message} {...f.register('colorHex')} />
          <span className="mt-2 inline-block h-3 w-16 rounded-full" style={{ background: f.watch('colorHex') }} aria-hidden />
        </div>
      </div>
      <TextField label="Slug (URL name)" hint="Leave empty to create it from the English name." error={e.slug?.message} {...f.register('slug')} />
    </FormCard>
  );
}
