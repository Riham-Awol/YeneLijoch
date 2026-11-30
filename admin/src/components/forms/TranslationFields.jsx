import { useState } from 'react';
import { LANGUAGES } from '../../auth/permissions.js';
import { TextField } from './TextField.jsx';
import { TextAreaField } from './MoreFields.jsx';

/**
 * Tabs for English / Amharic / Afaan Oromoo versions of the same fields.
 * fields: [{ name, label, multiline?, rows?, hint? }]; registers `translations.<lang>.<name>`.
 */
export function TranslationFields({ register, errors, fields, legend = 'Text in each language', watch }) {
  const [lang, setLang] = useState('en');
  const filled = (code) => fields.some((f) => (watch?.(`translations.${code}.${f.name}`) || '').trim());
  const langErrors = (code) => errors?.translations?.[code];
  return (
    <fieldset className="rounded-2xl border-2 border-line p-4">
      <legend className="px-1 text-sm font-extrabold">{legend}</legend>
      <div role="tablist" className="mb-4 flex flex-wrap gap-2">
        {LANGUAGES.map((l) => (
          <button
            key={l.code}
            type="button"
            role="tab"
            aria-selected={lang === l.code}
            onClick={() => setLang(l.code)}
            className={`rounded-full px-3.5 py-1.5 text-sm font-bold ring-2 ${lang === l.code ? 'bg-brand-500 text-white ring-brand-500' : 'bg-white ring-line'} ${langErrors(l.code) ? 'ring-berbere-500' : ''}`}
          >
            <span lang={l.code}>{l.native}</span>
            <span className={`ml-2 inline-block size-2 rounded-full ${filled(l.code) ? 'bg-sun-500' : 'bg-stone-300'}`} aria-label={filled(l.code) ? 'filled' : 'empty'} />
          </button>
        ))}
      </div>
      {LANGUAGES.map((l) => (
        <div key={l.code} role="tabpanel" hidden={lang !== l.code} lang={l.code} className="space-y-4">
          {fields.map((f) =>
            f.multiline ? (
              <TextAreaField key={f.name} label={`${f.label} (${l.label})`} rows={f.rows || 4} hint={f.hint} error={errors?.translations?.[l.code]?.[f.name]?.message} {...register(`translations.${l.code}.${f.name}`)} />
            ) : (
              <TextField key={f.name} label={`${f.label} (${l.label})`} hint={f.hint} error={errors?.translations?.[l.code]?.[f.name]?.message} {...register(`translations.${l.code}.${f.name}`)} />
            ),
          )}
        </div>
      ))}
      {(errors?.translations?.message || errors?.translations?.root?.message) && <p role="alert" className="mt-2 text-sm font-semibold text-berbere-600">{errors.translations.message || errors.translations.root.message}</p>}
    </fieldset>
  );
}

