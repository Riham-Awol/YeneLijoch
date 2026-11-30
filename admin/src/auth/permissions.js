/* Mirrors backend/src/modules/admin/permissions.js. The API is the authority; the UI only hides what you cannot use. */
export const PERMISSIONS = {
  ADMIN_USERS_READ: 'admin_users:read',
  ADMIN_USERS_MANAGE: 'admin_users:manage',
  DASHBOARD_VIEW: 'dashboard:view',
  CONTENT_MANAGE: 'content:manage',
  CONTENT_READ: 'content:read',
  CONTENT_WRITE: 'content:write',
  CONTENT_PUBLISH: 'content:publish',
  REVIEW_CULTURAL: 'reviews:cultural',
  REVIEW_LANGUAGE: 'reviews:language',
  STORIES_READ: 'stories:read',
  STORIES_WRITE: 'stories:write',
  STORIES_PUBLISH: 'stories:publish',
  EDUCATION_MANAGE: 'education:manage',
};

export const LANGUAGES = [
  { code: 'en', label: 'English', native: 'English' },
  { code: 'am', label: 'Amharic', native: 'አማርኛ' },
  { code: 'om', label: 'Afaan Oromoo', native: 'Afaan Oromoo' },
];

/** Best display name from a { en, am, om } translation map. */
export const pickText = (translations, field = 'name') => {
  for (const l of ['en', 'am', 'om']) if (translations?.[l]?.[field]) return translations[l][field];
  return '—';
};

export const ROLE_OPTIONS = [
  { value: 'SUPER_ADMIN', label: 'Super Administrator' },
  { value: 'CONTENT_ADMIN', label: 'Content Administrator' },
  { value: 'STORY_EDITOR', label: 'Story Editor' },
  { value: 'CULTURAL_REVIEWER', label: 'Cultural Reviewer' },
  { value: 'LANGUAGE_REVIEWER', label: 'Language Reviewer' },
  { value: 'EDUCATOR', label: 'Educator' },
];
