import { MutationCache, QueryClient } from '@tanstack/react-query';
import { isApiError } from '@/lib/api';

const MAX_RETRIES = 2;

export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        gcTime: 5 * 60_000,
        refetchOnWindowFocus: true,
        // Only retry transient failures; a 404 or 403 won't fix itself.
        retry: (failureCount, error) =>
          isApiError(error) && error.isRetryable && failureCount < MAX_RETRIES,
      },
      mutations: { retry: false },
    },
    mutationCache: new MutationCache(),
  });
}
