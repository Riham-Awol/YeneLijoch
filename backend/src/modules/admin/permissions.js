/*
 * Role-based permissions for the administration dashboard.
 * Keep in sync with docs/ARCHITECTURE.md ("Roles and permissions").
 */
export const ADMIN_ROLES = ['SUPER_ADMIN', 'CONTENT_ADMIN', 'STORY_EDITOR', 'CULTURAL_REVIEWER', 'LANGUAGE_REVIEWER', 'EDUCATOR'];

export const ROLE_LABELS = {
  SUPER_ADMIN: 'Super Administrator',
  CONTENT_ADMIN: 'Content Administrator',
  STORY_EDITOR: 'Story Editor',
  CULTURAL_REVIEWER: 'Cultural Reviewer',
  LANGUAGE_REVIEWER: 'Language Reviewer',
  EDUCATOR: 'Educator',
};

export const PERMISSIONS = {
  ADMIN_USERS_READ: 'admin_users:read',
  ADMIN_USERS_MANAGE: 'admin_users:manage',
  DASHBOARD_VIEW: 'dashboard:view',
  CONTENT_MANAGE: 'content:manage', // regions, locations, communities, categories, sources
  CONTENT_READ: 'content:read',
  CONTENT_WRITE: 'content:write', // community profiles, cultural facts (create, edit, submit)
  CONTENT_PUBLISH: 'content:publish', // publish, unpublish, archive library content
  STORIES_READ: 'stories:read',
  STORIES_WRITE: 'stories:write',
  STORIES_PUBLISH: 'stories:publish',
  REVIEW_CULTURAL: 'reviews:cultural',
  REVIEW_LANGUAGE: 'reviews:language',
  EDUCATION_MANAGE: 'education:manage', // vocabulary, quizzes, games (create, edit, submit)
  ANALYTICS_VIEW: 'analytics:view',
};

const P = PERMISSIONS;
const ALL = Object.values(P);

export const ROLE_PERMISSIONS = {
  SUPER_ADMIN: ALL,
  CONTENT_ADMIN: [P.DASHBOARD_VIEW, P.ADMIN_USERS_READ, P.CONTENT_MANAGE, P.CONTENT_READ, P.CONTENT_WRITE, P.CONTENT_PUBLISH, P.STORIES_READ, P.STORIES_WRITE, P.STORIES_PUBLISH, P.EDUCATION_MANAGE, P.ANALYTICS_VIEW],
  STORY_EDITOR: [P.DASHBOARD_VIEW, P.CONTENT_READ, P.CONTENT_WRITE, P.STORIES_READ, P.STORIES_WRITE],
  CULTURAL_REVIEWER: [P.DASHBOARD_VIEW, P.CONTENT_READ, P.STORIES_READ, P.REVIEW_CULTURAL],
  LANGUAGE_REVIEWER: [P.DASHBOARD_VIEW, P.CONTENT_READ, P.STORIES_READ, P.REVIEW_LANGUAGE],
  EDUCATOR: [P.DASHBOARD_VIEW, P.CONTENT_READ, P.STORIES_READ, P.EDUCATION_MANAGE],
};

export const permissionsFor = (role) => ROLE_PERMISSIONS[role] ?? [];
