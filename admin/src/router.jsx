import { createBrowserRouter } from 'react-router';
import { AppLayout } from './layouts/AppLayout.jsx';
import { DashboardPage } from './pages/DashboardPage.jsx';
import { NotFoundPage } from './pages/NotFoundPage.jsx';
import { LoginPage } from './pages/LoginPage.jsx';
import { TeamPage } from './pages/TeamPage.jsx';
import { RedirectIfAuthenticated, RequireAuth, RequirePermission } from './auth/guards.jsx';
import { PERMISSIONS } from './auth/permissions.js';
import { libraryRoutes } from './library/routes.jsx';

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
          { path: '*', element: <NotFoundPage /> },
        ],
      },
    ],
  },
];

export const createRouter = () => createBrowserRouter(routes);
