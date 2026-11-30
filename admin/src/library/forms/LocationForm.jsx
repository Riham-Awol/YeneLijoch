import { z } from 'zod';
import { SelectField, TextField } from '../../components/forms/TextField.jsx';
import { TranslationFields } from '../../components/forms/TranslationFields.jsx';
import { emptyTranslations, fromTranslationMap, toTranslationInput } from '../../components/forms/translationUtils.js';
import { FormCard } from '../formKit.jsx';
import { atLeastOneLanguage, numOrNull, optionalSlug, useEntityForm } from '../formUtils.js';
import { useOptions } from '../useLookups.js';
import { LOCATION_KINDS } from '../constants.js';

const FIELDS = ['name', 'description'];
const coord = (min, max, label) => z.string().refine((v) => v === '' || (!Number.isNaN(Number(v)) && Number(v) >= min && Number(v) <= max), `${label} must be between ${min} and ${max}`);
const schema = z.object({
  slug: optionalSlug,
  regionId: z.string().min(1, 'Choose a region'),
  kind: z.string().min(1, 'Choose a type'),
  latitude: coord(-90, 90, 'Latitude'),
  longitude: coord(-180, 180, 'Longitude'),
  translations: atLeastOneLanguage('name', 'name'),
});

export function LocationForm({ item, onSubmit, readOnly, isNew }) {
  const regions = useOptions('regions');
  const f = useEntityForm({
    schema,
    defaultValues: {
      slug: item?.slug || '',
      regionId: item?.regionId || '',
      kind: item?.kind || 'CITY',
      latitude: item?.latitude?.toString() ?? '',
      longitude: item?.longitude?.toString() ?? '',
      translations: item ? fromTranslationMap(item.translations, FIELDS) : emptyTranslations(FIELDS),
    },
    onSubmit,
    toBody: (v) => ({
      ...(v.slug ? { slug: v.slug } : {}),
      regionId: v.regionId,
      kind: v.kind,
      latitude: numOrNull(v.latitude),
      longitude: numOrNull(v.longitude),
      translations: toTranslationInput(v.translations, 'name', { editing: !isNew }),
    }),
  });
  const e = f.formState.errors;
  return (
    <FormCard onSubmit={f.submit} formError={f.formError} isSubmitting={f.formState.isSubmitting} readOnly={readOnly}>
      <TranslationFields register={f.register} errors={e} watch={f.watch} fields={[{ name: 'name', label: 'Name' }, { name: 'description', label: 'Description', multiline: true }]} />
      <div className="grid gap-4 sm:grid-cols-2">
        <SelectField label="Region" options={[{ value: '', label: 'Choose…' }, ...regions.options]} error={e.regionId?.message} {...f.register('regionId')} />
        <SelectField label="Type" options={LOCATION_KINDS} error={e.kind?.message} {...f.register('kind')} />
        <TextField label="Latitude (optional)" inputMode="decimal" error={e.latitude?.message} {...f.register('latitude')} />
        <TextField label="Longitude (optional)" inputMode="decimal" error={e.longitude?.message} {...f.register('longitude')} />
      </div>
      <TextField label="Slug (URL name)" hint="Leave empty to create it from the English name." error={e.slug?.message} {...f.register('slug')} />
    </FormCard>
  );
}
