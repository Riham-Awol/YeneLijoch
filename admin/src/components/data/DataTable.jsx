import { ChevronLeft, ChevronRight, Search } from 'lucide-react';
import { useRef } from 'react';

/** Debounced search box. */
export function SearchBox({ value, onChange, placeholder = 'Search…' }) {
  const timer = useRef();
  return (
    <label className="relative block min-w-56 flex-1">
      <span className="sr-only">Search</span>
      <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-muted" aria-hidden />
      <input
        key={value || ''}
        type="search"
        defaultValue={value || ''}
        onChange={(e) => {
          clearTimeout(timer.current);
          const next = e.target.value;
          timer.current = setTimeout(() => onChange(next), 300);
        }}
        placeholder={placeholder}
        className="w-full rounded-xl border-2 border-line bg-white py-2 pl-9 pr-3 outline-none focus:border-brand-500"
      />
    </label>
  );
}

export function FilterSelect({ label, value, onChange, options }) {
  return (
    <label className="flex items-center gap-2 text-sm font-bold">
      <span className="text-ink-muted">{label}</span>
      <select value={value || ''} onChange={(e) => onChange(e.target.value)} className="rounded-xl border-2 border-line bg-white px-2.5 py-2 font-semibold outline-none focus:border-brand-500">
        <option value="">All</option>
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </label>
  );
}

export function Pagination({ page, totalPages, total, onPage }) {
  if (!total) return null;
  return (
    <nav className="flex items-center justify-between gap-3 border-t border-line px-5 py-3 text-sm" aria-label="Pagination">
      <span className="text-ink-muted">{total} item{total === 1 ? '' : 's'}</span>
      <div className="flex items-center gap-2">
        <button className="rounded-full p-2 hover:bg-cream disabled:opacity-40" disabled={page <= 1} onClick={() => onPage(page - 1)} aria-label="Previous page"><ChevronLeft className="size-4" /></button>
        <span className="font-bold">Page {page} of {totalPages}</span>
        <button className="rounded-full p-2 hover:bg-cream disabled:opacity-40" disabled={page >= totalPages} onClick={() => onPage(page + 1)} aria-label="Next page"><ChevronRight className="size-4" /></button>
      </div>
    </nav>
  );
}

/** columns: [{ key, header, render(row) }] */
export function DataTable({ columns, rows, loading, empty = 'Nothing here yet.', onRowClick, rowLabel }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[640px] text-left text-sm">
        <thead className="border-b border-line bg-cream/60 text-ink-muted">
          <tr>{columns.map((c) => <th key={c.key} className="px-5 py-3 font-bold">{c.header}</th>)}</tr>
        </thead>
        <tbody>
          {loading && <tr><td className="px-5 py-6 text-ink-muted" colSpan={columns.length}>Loading…</td></tr>}
          {!loading && !rows?.length && <tr><td className="px-5 py-6 text-ink-muted" colSpan={columns.length}>{empty}</td></tr>}
          {rows?.map((row) => (
            <tr
              key={row.id}
              className={`border-b border-line last:border-0 ${onRowClick ? 'cursor-pointer hover:bg-cream/60' : ''}`}
              onClick={onRowClick ? () => onRowClick(row) : undefined}
              onKeyDown={onRowClick ? (e) => e.key === 'Enter' && onRowClick(row) : undefined}
              tabIndex={onRowClick ? 0 : undefined}
              aria-label={rowLabel ? rowLabel(row) : undefined}
            >
              {columns.map((c) => <td key={c.key} className="px-5 py-3 align-top">{c.render(row)}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
