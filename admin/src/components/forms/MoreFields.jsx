import { forwardRef, useId } from 'react';

export const TextAreaField = forwardRef(function TextAreaField({ label, error, hint, rows = 4, className = '', ...props }, ref) {
  const id = useId();
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-bold">{label}</label>
      <textarea
        id={id}
        ref={ref}
        rows={rows}
        aria-invalid={error ? 'true' : 'false'}
        className={`w-full rounded-xl border-2 bg-white px-3.5 py-2.5 outline-none transition focus:border-brand-500 ${error ? 'border-berbere-500' : 'border-line'}`}
        {...props}
      />
      {error ? <p className="mt-1 text-sm font-semibold text-berbere-600">{error}</p> : hint ? <p className="mt-1 text-sm text-ink-muted">{hint}</p> : null}
    </div>
  );
});

export const CheckboxField = forwardRef(function CheckboxField({ label, hint, className = '', ...props }, ref) {
  const id = useId();
  return (
    <div className={`flex items-start gap-3 ${className}`}>
      <input id={id} ref={ref} type="checkbox" className="mt-1 size-5 accent-brand-500" {...props} />
      <label htmlFor={id} className="text-sm">
        <span className="font-bold">{label}</span>
        {hint && <span className="block text-ink-muted">{hint}</span>}
      </label>
    </div>
  );
});
