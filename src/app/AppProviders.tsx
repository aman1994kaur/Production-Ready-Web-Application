/**
 * APP PROVIDERS: things every page needs, wrapped around the whole app.
 *   - QueryClientProvider: makes React Query available to all components
 *   - Toaster: the pop-up messages area
 * Tests pass their own `queryClient` so each test starts with an empty cache.
 */
import { QueryClientProvider, type QueryClient } from '@tanstack/react-query';
import { useState, type ReactNode } from 'react';
import { Toaster } from '@/components/ui';
import { createQueryClient } from './queryClient';

interface AppProvidersProps {
  children: ReactNode;
  queryClient?: QueryClient;
}

export function AppProviders({ children, queryClient }: AppProvidersProps) {
  // useState(() => ...) creates the client ONCE, not on every render.
  const [client] = useState(() => queryClient ?? createQueryClient());
  return (
    <QueryClientProvider client={client}>
      {children}
      <Toaster />
    </QueryClientProvider>
  );
}
