/**
 * Loads the dashboard numbers with React Query.
 * The key starts with sharedQueryKeys.dashboard so the products feature can mark it
 * out of date after a product changes.
 */
import { useQuery } from '@tanstack/react-query';
import { sharedQueryKeys } from '@/lib/query/sharedKeys';
import { dashboardApi } from '../api/dashboardApi';

export function useDashboardSummary() {
  return useQuery({
    queryKey: [...sharedQueryKeys.dashboard, 'summary'],
    queryFn: ({ signal }) => dashboardApi.summary(signal),
  });
}
