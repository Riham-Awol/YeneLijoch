const tones = {
  ok: 'bg-brand-50 text-brand-700 ring-brand-100',
  warn: 'bg-amber-50 text-amber-800 ring-amber-200',
  error: 'bg-red-50 text-berbere-600 ring-red-200',
  neutral: 'bg-stone-100 text-ink-muted ring-stone-200',
};

export function StatusBadge({ tone = 'neutral', children }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold ring-1 ${tones[tone]}`}>
      <span className="size-1.5 rounded-full bg-current" aria-hidden />
      {children}
    </span>
  );
}
