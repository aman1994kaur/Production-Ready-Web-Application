import { Link } from 'react-router';
import { EmptyState } from '@/components/ui';
import { StockBadge, type Product } from '@/features/products';
import { formatNumber } from '@/lib/utils/format';

export function LowStockList({ products }: { products: Product[] }) {
  if (products.length === 0) {
    return (
      <EmptyState
        title="All stocked up"
        description="No products are at or below their reorder level."
      />
    );
  }
  return (
    <ul className="divide-y divide-slate-100">
      {products.map((p) => (
        <li key={p.id} className="flex items-center justify-between gap-3 py-3">
          <div className="min-w-0">
            <Link
              to={`/products/${p.id}`}
              className="block truncate text-sm font-medium text-slate-900 hover:underline"
            >
              {p.name}
            </Link>
            <p className="text-xs text-slate-500">
              {formatNumber(p.quantity)} left · reorder at {formatNumber(p.reorderLevel)}
            </p>
          </div>
          <StockBadge product={p} />
        </li>
      ))}
    </ul>
  );
}
