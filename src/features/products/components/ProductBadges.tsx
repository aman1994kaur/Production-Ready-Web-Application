import { Badge } from '@/components/ui';
import { getStockLevel, STATUS_META, STOCK_LEVEL_META } from '../model/stock';
import type { Product, ProductStatus } from '../model/types';

export function StockBadge({ product }: { product: Pick<Product, 'quantity' | 'reorderLevel'> }) {
  const meta = STOCK_LEVEL_META[getStockLevel(product)];
  return <Badge tone={meta.tone}>{meta.label}</Badge>;
}

export function StatusBadge({ status }: { status: ProductStatus }) {
  const meta = STATUS_META[status];
  return <Badge tone={meta.tone}>{meta.label}</Badge>;
}
