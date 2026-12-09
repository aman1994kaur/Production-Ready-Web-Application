/**
 * DASHBOARD CONTRACT: what GET /dashboard/summary returns.
 * The numbers are calculated by the backend; the frontend only displays them.
 */
import { z } from 'zod';
import { productSchema } from '@/features/products';

export const dashboardSummarySchema = z.object({
  totalProducts: z.number().int(),
  activeProducts: z.number().int(),
  totalInventoryValue: z.number(), // sum of price × quantity
  lowStockCount: z.number().int(),
  outOfStockCount: z.number().int(),
  categoryBreakdown: z.array(
    z.object({
      categoryId: z.string(),
      categoryName: z.string(),
      productCount: z.number().int(),
      inventoryValue: z.number(),
    }),
  ),
  lowStockProducts: z.array(productSchema), // most urgent first
});
export type DashboardSummary = z.infer<typeof dashboardSummarySchema>;
