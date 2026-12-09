import { useQuery } from '@tanstack/react-query';
import { sharedQueryKeys } from '@/lib/query/sharedKeys';
import { dashboardApi } from '../api/dashboardApi';

export function useDashboardSummary() {
  return useQuery({
    queryKey: [...sharedQueryKeys.dashboard, 'summary'],
    queryFn: ({ signal }) => dashboardApi.summary(signal),
  });
}
