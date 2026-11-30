import { useFieldArray } from 'react-hook-form';
import { Plus, Trash2 } from 'lucide-react';
import { Button } from '../../components/ui/Button.jsx';
import { useOptions } from '../useLookups.js';

/** Editable list of { sourceId, citation } — the references that back up a fact or profile. */
export function SourceLinksField({ control, register, errors }) {
  const { fields, append, remove } = useFieldArray({ control, name: 'sources' });
  const sources = useOptions('sources', { label: (s) => s.title });
  return (
    <fieldset className="rounded-2xl border-2 border-line p-4">
      <legend className="px-1 text-sm font-extrabold">References</legend>
      <p className="mb-3 text-sm text-ink-muted">Every fact needs at least one reference before it can be reviewed. Add new references on the References page.</p>
      <div className="space-y-3">
        {fields.map((field, i) => (
          <div key={field.id} className="grid gap-2 sm:grid-cols-[1fr_180px_auto]">
            <select aria-label={`Reference ${i + 1}`} className="rounded-xl border-2 border-line bg-white px-3 py-2" {...register(`sources.${i}.sourceId`)}>
              <option value="">Choose a reference…</option>
              {sources.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
            <input aria-label={`Citation ${i + 1}`} placeholder="Page / section (optional)" className="rounded-xl border-2 border-line bg-white px-3 py-2" {...register(`sources.${i}.citation`)} />
            <Button type="button" variant="ghost" icon={Trash2} onClick={() => remove(i)} aria-label={`Remove reference ${i + 1}`} />
          </div>
        ))}
      </div>
      {errors?.sources?.message && <p className="mt-2 text-sm font-semibold text-berbere-600">{errors.sources.message}</p>}
      <Button type="button" variant="secondary" icon={Plus} className="mt-3" onClick={() => append({ sourceId: '', citation: '' })}>Add reference</Button>
    </fieldset>
  );
}

