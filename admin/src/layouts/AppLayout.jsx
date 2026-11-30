import { useState } from 'react';
import { Outlet } from 'react-router';
import { Sidebar } from '../components/layout/Sidebar.jsx';
import { Header } from '../components/layout/Header.jsx';
import { NAV_ITEMS } from '../components/layout/navigation.js';
import { AccountMenu } from '../components/layout/AccountMenu.jsx';
import { useAuth } from '../auth/useAuth.js';

export function AppLayout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { can } = useAuth();
  const items = NAV_ITEMS.filter((i) => !i.permission || can(i.permission));
  return (
    <div className="flex h-full">
      <Sidebar items={items} open={menuOpen} onClose={() => setMenuOpen(false)} />
      <div className="flex min-w-0 flex-1 flex-col overflow-y-auto">
        <Header onMenu={() => setMenuOpen(true)} right={<AccountMenu />} />
        <main className="mx-auto w-full max-w-6xl flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
