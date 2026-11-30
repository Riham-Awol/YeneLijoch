const STYLES = {
  DRAFT: 'bg-stone-100 text-ink-muted ring-stone-200',
  IN_REVIEW: 'bg-sky-50 text-sky-800 ring-sky-200',
  APPROVED: 'bg-amber-50 text-amber-800 ring-amber-200',
  PUBLISHED: 'bg-brand-50 text-brand-700 ring-brand-100',
  ARCHIVED: 'bg-stone-200 text-stone-600 ring-stone-300',
};
const LABELS = { DRAFT: 'Draft', IN_REVIEW: 'In review', APPROVED: 'Approved', PUBLISHED: 'Published', ARCHIVED: 'Archived' };

export function ContentStatusBadge({ status }) {
  return <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-bold ring-1 ${STYLES[status] || STYLES.DRAFT}`}>{LABELS[status] || status}</span>;
}

export function Tag({ children, tone = 'neutral' }) {
  const t = { neutral: 'bg-stone-100 text-ink-muted', sample: 'bg-violet-50 text-violet-700', warn: 'bg-amber-50 text-amber-800', archived: 'bg-stone-200 text-stone-600' }[tone];
  return <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-bold ${t}`}>{children}</span>;
}

/** Shows which of en/am/om exist. */
export function LanguageDots({ translations, field = 'name' }) {
  return (
    <span className="inline-flex gap-1" aria-label="Languages">
      {['en', 'am', 'om'].map((l) => (
        <span key={l} title={l} className={`rounded px-1.5 py-0.5 text-[10px] font-extrabold uppercase ${translations?.[l]?.[field] ? 'bg-brand-500 text-white' : 'bg-stone-100 text-stone-400 line-through'}`}>
          {l}
        </span>
      ))}
    </span>
  );
}
