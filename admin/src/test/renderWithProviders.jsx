import { render } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { routes } from '../router.jsx';
import { AuthProvider } from '../auth/AuthContext.jsx';

export function renderRoute(path = '/') {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const router = createMemoryRouter(routes, { initialEntries: [path] });
  return {
    router,
    ...render(
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <RouterProvider router={router} />
        </AuthProvider>
      </QueryClientProvider>,
    ),
  };
}

const ALL = ['admin_users:read', 'admin_users:manage', 'dashboard:view', 'content:manage', 'content:read', 'content:write', 'content:publish', 'stories:read', 'stories:write', 'stories:publish', 'stories:read', 'stories:write', 'stories:publish', 'reviews:cultural', 'reviews:language', 'education:manage', 'analytics:view'];

export const superAdmin = { id: 'a1', fullName: 'Tigist Alemu', email: 'tigist@example.test', role: 'SUPER_ADMIN', roleLabel: 'Super Administrator', permissions: ALL, isActive: true };
export const storyEditor = { id: 'a2', fullName: 'Bekele Tadesse', email: 'bekele@example.test', role: 'STORY_EDITOR', roleLabel: 'Story Editor', permissions: ['dashboard:view', 'stories:read', 'stories:write'], isActive: true };
