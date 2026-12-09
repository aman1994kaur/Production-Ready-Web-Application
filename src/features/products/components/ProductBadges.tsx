/** Small coloured badges for a product's stock level and status. */
import { Badge } from '@/components/ui';
import { getStockLevel, STATUS_LABELS, STOCK_LEVEL_LABELS } from '../model/stock';
import type { Product, ProductStatus } from '../model/types';

export function StockBadge({ product }: { product: Pick<Product, 'quantity' | 'reorderLevel'> }) {
  const { label, tone } = STOCK_LEVEL_LABELS[getStockLevel(product)];
  return <Badge tone={tone}>{label}</Badge>;
}

export function StatusBadge({ status }: { status: ProductStatus }) {
  const { label, tone } = STATUS_LABELS[status];
  return <Badge tone={tone}>{label}</Badge>;
}
