import { z } from 'zod';
import { productSchema } from '@/features/products';

/** Contract: GET /dashboard/summary. */
export const dashboardSummarySchema = z.object({
  totalProducts: z.number().int(),
  activeProducts: z.number().int(),
  totalInventoryValue: z.number(),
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
  /** Products at or below their reorder level, most urgent first. */
  lowStockProducts: z.array(productSchema),
});
export type DashboardSummary = z.infer<typeof dashboardSummarySchema>;
