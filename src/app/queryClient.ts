/**
 * REACT QUERY SETTINGS for the whole app.
 * React Query fetches server data, caches it, and re-fetches it when it may be out of date.
 */
import { QueryClient } from '@tanstack/react-query';
import { isApiError } from '@/lib/api';

export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30 * 1000, // data counts as fresh for 30 seconds (no re-fetch in that time)
        refetchOnWindowFocus: true, // coming back to the tab refreshes stale data
        // Retry up to 2 times, but only for temporary problems (network, timeout, server error).
        retry: (failureCount, error) => isApiError(error) && error.isRetryable && failureCount < 2,
      },
      mutations: { retry: false }, // never repeat a create/update/delete automatically
    },
  });
}
