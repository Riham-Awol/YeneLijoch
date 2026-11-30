/* Mirrors backend/src/modules/admin/permissions.js. The API is the authority; the UI only hides what you cannot use. */
export const PERMISSIONS = {
  ADMIN_USERS_READ: 'admin_users:read',
  ADMIN_USERS_MANAGE: 'admin_users:manage',
  DASHBOARD_VIEW: 'dashboard:view',
};

export const ROLE_OPTIONS = [
  { value: 'SUPER_ADMIN', label: 'Super Administrator' },
  { value: 'CONTENT_ADMIN', label: 'Content Administrator' },
  { value: 'STORY_EDITOR', label: 'Story Editor' },
  { value: 'CULTURAL_REVIEWER', label: 'Cultural Reviewer' },
  { value: 'LANGUAGE_REVIEWER', label: 'Language Reviewer' },
  { value: 'EDUCATOR', label: 'Educator' },
];
