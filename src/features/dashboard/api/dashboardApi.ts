/** DASHBOARD ENDPOINT */
import { http } from '@/lib/api';
import { dashboardSummarySchema, type DashboardSummary } from '../model/types';

export const dashboardApi = {
  summary: (signal?: AbortSignal): Promise<DashboardSummary> =>
    http.get('/dashboard/summary', { schema: dashboardSummarySchema, signal }),
};
