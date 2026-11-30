import { forwardRef, useId } from 'react';

/** Labelled input with accessible error text. Works with react-hook-form's register(). */
export const TextField = forwardRef(function TextField({ label, error, hint, className = '', ...props }, ref) {
  const id = useId();
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-bold">{label}</label>
      <input
        id={id}
        ref={ref}
        aria-invalid={error ? 'true' : 'false'}
        aria-describedby={error ? `${id}-err` : hint ? `${id}-hint` : undefined}
        className={`w-full rounded-xl border-2 bg-white px-3.5 py-2.5 outline-none transition focus:border-brand-500 ${error ? 'border-berbere-500' : 'border-line'}`}
        {...props}
      />
      {error ? (
        <p id={`${id}-err`} className="mt-1 text-sm font-semibold text-berbere-600">{error}</p>
      ) : hint ? (
        <p id={`${id}-hint`} className="mt-1 text-sm text-ink-muted">{hint}</p>
      ) : null}
    </div>
  );
});

export const SelectField = forwardRef(function SelectField({ label, error, options, className = '', ...props }, ref) {
  const id = useId();
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-bold">{label}</label>
      <select id={id} ref={ref} aria-invalid={error ? 'true' : 'false'} className="w-full rounded-xl border-2 border-line bg-white px-3 py-2.5 outline-none focus:border-brand-500" {...props}>
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
      {error && <p className="mt-1 text-sm font-semibold text-berbere-600">{error}</p>}
    </div>
  );
});
