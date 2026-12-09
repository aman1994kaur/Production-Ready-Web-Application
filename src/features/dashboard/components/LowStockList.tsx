/** NEEDS RESTOCKING: the products that are low or out of stock. */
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
      {products.map((product) => (
        <li key={product.id} className="flex items-center justify-between gap-3 py-3">
          <div className="min-w-0">
            <Link
              to={`/products/${product.id}`}
              className="block truncate text-sm font-medium text-slate-900 hover:underline"
            >
              {product.name}
            </Link>
            <p className="text-xs text-slate-500">
              {formatNumber(product.quantity)} left · reorder at{' '}
              {formatNumber(product.reorderLevel)}
            </p>
          </div>
          <StockBadge product={product} />
        </li>
      ))}
    </ul>
  );
}
