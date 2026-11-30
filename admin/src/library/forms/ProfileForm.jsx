import { z } from 'zod';
import { SelectField } from '../../components/forms/TextField.jsx';
import { CheckboxField } from '../../components/forms/MoreFields.jsx';
import { TranslationFields } from '../../components/forms/TranslationFields.jsx';
import { emptyTranslations, fromTranslationMap, toTranslationInput } from '../../components/forms/translationUtils.js';
import { FormCard } from '../formKit.jsx';
import { atLeastOneLanguage, useEntityForm, sourcesToBody } from '../formUtils.js';
import { useOptions } from '../useLookups.js';
import { SourceLinksField } from './SourceLinksField.jsx';

const FIELDS = ['overview', 'greeting'];

export function ProfileForm({ item, onSubmit, readOnly, isNew }) {
  const communities = useOptions('communities', { enabled: isNew });
  const schema = z.object({
    communityId: isNew ? z.string().min(1, 'Choose a community') : z.string(),
    isPlaceholder: z.boolean(),
    translations: atLeastOneLanguage('overview', 'overview'),
    sources: z.array(z.object({ sourceId: z.string(), citation: z.string().nullable().optional() })),
  });
  const f = useEntityForm({
    schema,
    defaultValues: {
      communityId: item?.communityId || '',
      isPlaceholder: item?.isPlaceholder ?? false,
      translations: item ? fromTranslationMap(item.translations, FIELDS) : emptyTranslations(FIELDS),
      sources: (item?.sources || []).map((s) => ({ sourceId: s.sourceId, citation: s.citation || '' })),
    },
    onSubmit,
    toBody: (v) => ({
      ...(isNew ? { communityId: v.communityId } : {}),
      isPlaceholder: v.isPlaceholder,
      translations: toTranslationInput(v.translations, 'overview', { editing: !isNew }),
      sources: sourcesToBody(v.sources),
    }),
  });
  const e = f.formState.errors;
  return (
    <FormCard onSubmit={f.submit} formError={f.formError} isSubmitting={f.formState.isSubmitting} readOnly={readOnly}>
      {isNew ? (
        <SelectField label="Community" options={[{ value: '', label: 'Choose…' }, ...communities.options.filter((o) => !o.item.profile)]} error={e.communityId?.message} {...f.register('communityId')} />
      ) : (
        <p className="text-sm text-ink-muted">Profile of <strong className="text-ink">{item?.community?.translations?.en?.name || item?.community?.slug}</strong></p>
      )}
      <CheckboxField label="Placeholder profile" hint="Shown while accurate content is still being prepared. Placeholders must not make claims about the community." {...f.register('isPlaceholder')} />
      <TranslationFields
        register={f.register}
        errors={e}
        watch={f.watch}
        fields={[
          { name: 'overview', label: 'Overview for children', multiline: true, rows: 6, hint: 'Short sentences. Only reviewed, referenced facts.' },
          { name: 'greeting', label: 'A common greeting (optional)' },
        ]}
      />
      <SourceLinksField control={f.control} register={f.register} errors={e} />
    </FormCard>
  );
}
