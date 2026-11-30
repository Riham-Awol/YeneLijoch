import { LayoutDashboard, Users } from 'lucide-react';
import { PERMISSIONS } from '../../auth/permissions.js';

/* Only routes that actually exist are listed, and only to staff who have the permission. */
export const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true, permission: PERMISSIONS.DASHBOARD_VIEW },
  { to: '/team', label: 'Team', icon: Users, permission: PERMISSIONS.ADMIN_USERS_READ },
];
