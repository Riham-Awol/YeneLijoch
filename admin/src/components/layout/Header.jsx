import { Menu } from 'lucide-react';
import { Logo } from './Logo.jsx';

export function Header({ onMenu, right }) {
  return (
    <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-line bg-white/90 px-4 backdrop-blur sm:px-6">
      <button className="rounded-full p-2 hover:bg-black/5 lg:hidden" onClick={onMenu} aria-label="Open menu" aria-controls="sidebar">
        <Menu className="size-5" />
      </button>
      <div className="lg:hidden"><Logo compact /></div>
      <div className="ml-auto flex items-center gap-3">{right}</div>
    </header>
  );
}
