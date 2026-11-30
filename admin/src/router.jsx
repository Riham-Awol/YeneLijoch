import { createBrowserRouter } from 'react-router';
import { AppLayout } from './layouts/AppLayout.jsx';
import { DashboardPage } from './pages/DashboardPage.jsx';
import { NotFoundPage } from './pages/NotFoundPage.jsx';
import { LoginPage } from './pages/LoginPage.jsx';
import { TeamPage } from './pages/TeamPage.jsx';
import { RedirectIfAuthenticated, RequireAuth, RequirePermission } from './auth/guards.jsx';
import { PERMISSIONS } from './auth/permissions.js';
import { libraryRoutes } from './library/routes.jsx';
import { educationRoutes } from './education/routes.jsx';
import { StoriesListPage } from './stories/StoriesListPage.jsx';
import { StoryEditorPage } from './stories/StoryEditorPage.jsx';

export const routes = [
  { element: <RedirectIfAuthenticated />, children: [{ path: '/login', element: <LoginPage /> }] },
  {
    element: <RequireAuth />,
    children: [
      {
        path: '/',
        element: <AppLayout />,
        children: [
          { index: true, element: <DashboardPage /> },
          { path: 'team', element: <RequirePermission permission={PERMISSIONS.ADMIN_USERS_READ}><TeamPage /></RequirePermission> },
          ...libraryRoutes,
          ...educationRoutes,
          { path: 'stories', element: <RequirePermission permission={PERMISSIONS.STORIES_READ}><StoriesListPage /></RequirePermission> },
          { path: 'stories/:id', element: <RequirePermission permission={PERMISSIONS.STORIES_READ}><StoryEditorPage /></RequirePermission> },
          { path: '*', element: <NotFoundPage /> },
        ],
      },
    ],
  },
];

export const createRouter = () => createBrowserRouter(routes);
