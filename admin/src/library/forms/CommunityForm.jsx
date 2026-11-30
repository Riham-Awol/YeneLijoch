import { useFieldArray } from 'react-hook-form';
import { z } from 'zod';
import { Plus, Trash2 } from 'lucide-react';
import { TextField } from '../../components/forms/TextField.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { TranslationFields } from '../../components/forms/TranslationFields.jsx';
import { emptyTranslations, fromTranslationMap, toTranslationInput } from '../../components/forms/translationUtils.js';
import { FormCard } from '../formKit.jsx';
import { atLeastOneLanguage, optionalSlug, useEntityForm } from '../formUtils.js';
import { useOptions } from '../useLookups.js';

const FIELDS = ['name', 'alternativeNames', 'summary'];
const schema = z.object({
  slug: optionalSlug,
  sortOrder: z.string().regex(/^\d{1,4}$/, 'Whole number'),
  translations: atLeastOneLanguage('name', 'name'),
  locations: z.array(z.object({ regionId: z.string().min(1, 'Choose a region'), locationId: z.string(), note: z.string() })),
  categoryIds: z.array(z.string()),
});

function PlaceRow({ index, register, watch, remove, regions }) {
  const regionId = watch(`locations.${index}.regionId`);
  const locations = useOptions('locations', { params: { regionId }, enabled: !!regionId });
  return (
    <div className="grid gap-2 sm:grid-cols-[1fr_1fr_1fr_auto]">
      <select aria-label={`Region ${index + 1}`} className="rounded-xl border-2 border-line bg-white px-3 py-2" {...register(`locations.${index}.regionId`)}>
        <option value="">Region…</option>
        {regions.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
      <select aria-label={`Location ${index + 1}`} className="rounded-xl border-2 border-line bg-white px-3 py-2" disabled={!regionId} {...register(`locations.${index}.locationId`)}>
        <option value="">Whole region</option>
        {locations.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
      <input aria-label={`Note ${index + 1}`} placeholder="Note (optional)" className="rounded-xl border-2 border-line bg-white px-3 py-2" {...register(`locations.${index}.note`)} />
      <Button type="button" variant="ghost" icon={Trash2} onClick={() => remove(index)} aria-label={`Remove place ${index + 1}`} />
    </div>
  );
}

export function CommunityForm({ item, onSubmit, readOnly, isNew }) {
  const regions = useOptions('regions');
  const categories = useOptions('categories');
  const f = useEntityForm({
    schema,
    defaultValues: {
      slug: item?.slug || '',
      sortOrder: String(item?.sortOrder ?? 0),
      translations: item ? fromTranslationMap(item.translations, FIELDS) : emptyTranslations(FIELDS),
      locations: (item?.locations || []).map((l) => ({ regionId: l.regionId, locationId: l.locationId || '', note: l.note || '' })),
      categoryIds: (item?.categories || []).map((c) => c.id),
    },
    onSubmit,
    toBody: (v) => ({
      ...(v.slug ? { slug: v.slug } : {}),
      sortOrder: Number(v.sortOrder),
      translations: toTranslationInput(v.translations, 'name', { editing: !isNew }),
      locations: v.locations.map((l) => ({ regionId: l.regionId, locationId: l.locationId || null, note: l.note?.trim() || null })),
      categoryIds: v.categoryIds || [],
    }),
  });
  const places = useFieldArray({ control: f.control, name: 'locations' });
  const e = f.formState.errors;

  return (
    <FormCard onSubmit={f.submit} formError={f.formError} isSubmitting={f.formState.isSubmitting} readOnly={readOnly}>
      <TranslationFields
        register={f.register}
        errors={e}
        watch={f.watch}
        fields={[
          { name: 'name', label: 'Name' },
          { name: 'alternativeNames', label: 'Other names / spellings', hint: 'Comma separated' },
          { name: 'summary', label: 'Short summary', multiline: true, rows: 3 },
        ]}
      />
      <fieldset className="rounded-2xl border-2 border-line p-4">
        <legend className="px-1 text-sm font-extrabold">Where the community lives</legend>
        <p className="mb-3 text-sm text-ink-muted">A community can live in several regions and places. Do not assume a single region.</p>
        <div className="space-y-3">
          {places.fields.map((field, i) => <PlaceRow key={field.id} index={i} register={f.register} watch={f.watch} remove={places.remove} regions={regions.options} />)}
        </div>
        {e.locations?.message && <p className="mt-2 text-sm font-semibold text-berbere-600">{e.locations.message}</p>}
        <Button type="button" variant="secondary" icon={Plus} className="mt-3" onClick={() => places.append({ regionId: '', locationId: '', note: '' })}>Add place</Button>
      </fieldset>
      <fieldset className="rounded-2xl border-2 border-line p-4">
        <legend className="px-1 text-sm font-extrabold">Relevant categories</legend>
        <div className="grid gap-2 sm:grid-cols-2">
          {categories.options.map((c) => (
            <label key={c.value} className="flex items-center gap-2 text-sm">
              <input type="checkbox" value={c.value} className="size-4 accent-brand-500" {...f.register('categoryIds')} />
              {c.label}
            </label>
          ))}
        </div>
      </fieldset>
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField label="Display order" inputMode="numeric" error={e.sortOrder?.message} {...f.register('sortOrder')} />
        <TextField label="Slug (URL name)" hint="Leave empty to create it from the English name." error={e.slug?.message} {...f.register('slug')} />
      </div>
    </FormCard>
  );
}
