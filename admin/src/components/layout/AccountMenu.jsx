import { LogOut } from 'lucide-react';
import { useAuth } from '../../auth/useAuth.js';
import { Button } from '../ui/Button.jsx';

export function AccountMenu() {
  const { admin, logout } = useAuth();
  if (!admin) return null;
  const initials = admin.fullName.split(/\s+/).map((p) => p[0]).slice(0, 2).join('').toUpperCase();
  return (
    <div className="flex items-center gap-3">
      <div className="hidden text-right leading-tight sm:block">
        <div className="text-sm font-bold">{admin.fullName}</div>
        <div className="text-xs font-semibold text-ink-muted">{admin.roleLabel}</div>
      </div>
      <div className="grid size-10 place-items-center rounded-full bg-sun-400 font-extrabold" aria-hidden>{initials}</div>
      <Button variant="ghost" icon={LogOut} onClick={logout}>Sign out</Button>
    </div>
  );
}
