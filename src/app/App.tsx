import { Suspense, useEffect } from 'react';
import { createBrowserRouter, RouterProvider } from 'react-router';
import { FullPageSpinner } from '@/components/ui';
import { initAuth, restoreSession } from '@/features/auth';
import { AppProviders } from './AppProviders';
import { routes } from './routes';

const router = createBrowserRouter(routes);

initAuth();

export function App() {
  useEffect(() => {
    void restoreSession();
  }, []);

  return (
    <AppProviders>
      <Suspense fallback={<FullPageSpinner />}>
        <RouterProvider router={router} />
      </Suspense>
    </AppProviders>
  );
}
