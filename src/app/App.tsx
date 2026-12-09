/**
 * THE APP COMPONENT: the top of the component tree.
 * 1. Connects login-token refreshing to the HTTP client (initAuth).
 * 2. Tries to restore a saved session when the app opens (restoreSession).
 * 3. Renders the providers and the router, which shows the page for the current URL.
 */
import { useEffect } from 'react';
import { createBrowserRouter, RouterProvider } from 'react-router';
import { initAuth, restoreSession } from '@/features/auth';
import { AppProviders } from './AppProviders';
import { routes } from './routes';

const router = createBrowserRouter(routes);

initAuth();

export function App() {
  // An empty dependency list [] means "run once, when the app first appears".
  useEffect(() => {
    void restoreSession();
  }, []);

  return (
    <AppProviders>
      <RouterProvider router={router} />
    </AppProviders>
  );
}
