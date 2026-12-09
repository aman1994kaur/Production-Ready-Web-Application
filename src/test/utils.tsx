/**
 * TEST HELPERS
 *   renderWithProviders(<Component />)  draw one component with everything it needs (router, React Query)
 *   renderApp('/products')              draw the WHOLE app at a URL, for user-journey tests
 *   signInAs('viewer')                  sign in through the mock API before a test
 * Each returns `user` (from user-event) to click and type like a real person.
 */
import { QueryClient } from '@tanstack/react-query';
import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactElement } from 'react';
import { createMemoryRouter, RouterProvider, type RouteObject } from 'react-router';
import { AppProviders } from '@/app/AppProviders';
import { routes } from '@/app/routes';
import { login } from '@/features/auth/api/session';
import type { Role } from '@/features/auth';
import { MOCK_PASSWORD } from '@/mocks/data/seed';

export function createTestQueryClient() {
  return new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: Infinity }, mutations: { retry: false } },
  });
}

/** Render a component inside providers and a memory router. */
export function renderWithProviders(
  ui: ReactElement,
  {
    route = '/',
    path = '/',
    extraRoutes = [],
  }: { route?: string; path?: string; extraRoutes?: RouteObject[] } = {},
) {
  const router = createMemoryRouter([{ path, element: ui }, ...extraRoutes], {
    initialEntries: [route],
  });
  return {
    user: userEvent.setup(),
    router,
    ...render(
      <AppProviders queryClient={createTestQueryClient()}>
        <RouterProvider router={router} />
      </AppProviders>,
    ),
  };
}

/** Render the real application route tree at `route`. */
export function renderApp(route = '/') {
  const router = createMemoryRouter(routes, { initialEntries: [route] });
  return {
    user: userEvent.setup(),
    router,
    ...render(
      <AppProviders queryClient={createTestQueryClient()}>
        <RouterProvider router={router} />
      </AppProviders>,
    ),
  };
}

/** Sign in against the mock API, exactly as the login form does. */
export async function signInAs(role: Role = 'admin') {
  return login({ email: `${role}@stockpilot.dev`, password: MOCK_PASSWORD });
}
