import { BookMarked, BookOpenText, Gamepad2, Languages, ListChecks, Globe2, LayoutDashboard, Lightbulb, MapPin, Shapes, UserRoundSearch, Users, UsersRound } from 'lucide-react';
import { PERMISSIONS } from '../../auth/permissions.js';

/* Only routes that actually exist are listed, and only to staff who have the permission. */
export const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true, permission: PERMISSIONS.DASHBOARD_VIEW },
  { section: 'Stories' },
  { to: '/stories', label: 'Stories', icon: BookOpenText, permission: PERMISSIONS.STORIES_READ },
  { section: 'Learning activities' },
  { to: '/education/quizzes', label: 'Quizzes', icon: ListChecks, permission: PERMISSIONS.CONTENT_READ },
  { to: '/education/games', label: 'Games', icon: Gamepad2, permission: PERMISSIONS.CONTENT_READ },
  { to: '/education/vocabulary', label: 'Vocabulary', icon: Languages, permission: PERMISSIONS.CONTENT_READ },
  { section: 'Cultural library' },
  { to: '/library/communities', label: 'Communities', icon: UsersRound, permission: PERMISSIONS.CONTENT_READ },
  { to: '/library/profiles', label: 'Community profiles', icon: UserRoundSearch, permission: PERMISSIONS.CONTENT_READ },
  { to: '/library/facts', label: 'Cultural facts', icon: Lightbulb, permission: PERMISSIONS.CONTENT_READ },
  { to: '/library/categories', label: 'Categories', icon: Shapes, permission: PERMISSIONS.CONTENT_READ },
  { to: '/library/regions', label: 'Regions', icon: Globe2, permission: PERMISSIONS.CONTENT_READ },
  { to: '/library/locations', label: 'Locations', icon: MapPin, permission: PERMISSIONS.CONTENT_READ },
  { to: '/library/sources', label: 'References', icon: BookMarked, permission: PERMISSIONS.CONTENT_READ },
  { section: 'Administration' },
  { to: '/team', label: 'Team', icon: Users, permission: PERMISSIONS.ADMIN_USERS_READ },
];
