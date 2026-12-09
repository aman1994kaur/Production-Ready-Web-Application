/**
 * STOCK LEVEL RULES and badge labels.
 * Pure functions (no React, no API) are the easiest code to test: see model.test.ts.
 */
import type { BadgeTone } from '@/components/ui';
import type { Product, ProductStatus } from './types';

export type StockLevel = 'in_stock' | 'low_stock' | 'out_of_stock';

export function getStockLevel(product: Pick<Product, 'quantity' | 'reorderLevel'>): StockLevel {
  if (product.quantity <= 0) return 'out_of_stock';
  if (product.quantity <= product.reorderLevel) return 'low_stock';
  return 'in_stock';
}

/** Text and colour for each stock level. */
export const STOCK_LEVEL_LABELS: Record<StockLevel, { label: string; tone: BadgeTone }> = {
  in_stock: { label: 'In stock', tone: 'success' },
  low_stock: { label: 'Low stock', tone: 'warning' },
  out_of_stock: { label: 'Out of stock', tone: 'danger' },
};

/** Text and colour for each product status. */
export const STATUS_LABELS: Record<ProductStatus, { label: string; tone: BadgeTone }> = {
  active: { label: 'Active', tone: 'info' },
  draft: { label: 'Draft', tone: 'neutral' },
  archived: { label: 'Archived', tone: 'neutral' },
};
