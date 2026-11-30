import { NavLink } from 'react-router';
import { X } from 'lucide-react';
import { Logo } from './Logo.jsx';

export function Sidebar({ items, open, onClose }) {
  return (
    <>
      <div
        className={`fixed inset-0 z-30 bg-ink/40 transition-opacity lg:hidden ${open ? 'opacity-100' : 'pointer-events-none opacity-0'}`}
        onClick={onClose}
        aria-hidden
      />
      <aside
        id="sidebar"
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-line bg-white transition-transform lg:static lg:translate-x-0 ${open ? 'translate-x-0' : '-translate-x-full'}`}
        aria-label="Main navigation"
      >
        <div className="tibeb-ribbon" />
        <div className="flex items-center justify-between px-5 py-5">
          <Logo />
          <button className="rounded-full p-2 hover:bg-black/5 lg:hidden" onClick={onClose} aria-label="Close menu">
            <X className="size-5" />
          </button>
        </div>
        <nav className="flex-1 space-y-1 overflow-y-auto px-3">
          {items.map(({ to, label, icon: Icon, end, section }) => section ? (
            <div key={section} className="px-3 pb-1 pt-4 text-xs font-extrabold uppercase tracking-wide text-ink-muted">{section}</div>
          ) : (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-bold transition ${isActive ? 'bg-brand-500 text-white' : 'text-ink hover:bg-cream'}`
              }
            >
              <Icon className="size-5" aria-hidden />
              {label}
            </NavLink>
          ))}
        </nav>
        <p className="px-5 py-4 text-xs text-ink-muted">Discover Ethiopia. Experience Our Cultures.</p>
      </aside>
    </>
  );
}
