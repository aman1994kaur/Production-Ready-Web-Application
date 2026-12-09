/**
 * PRODUCT TABLE: tells the generic <DataTable> which columns to show for products.
 */
import { useMemo, type ReactNode } from 'react';
import { Link } from 'react-router';
import { DataTable, type Column, type SortState } from '@/components/ui';
import { formatCurrency, formatDate, formatNumber } from '@/lib/utils/format';
import { usePrefetchProduct } from '../hooks/useProductQueries';
import type { Product } from '../model/types';
import { StatusBadge, StockBadge } from './ProductBadges';

interface ProductTableProps {
  products: Product[] | undefined;
  isLoading: boolean;
  isFetching: boolean;
  sort: SortState;
  onSortChange: (sort: SortState) => void;
  empty: ReactNode;
}

export function ProductTable({
  products,
  isLoading,
  isFetching,
  sort,
  onSortChange,
  empty,
}: ProductTableProps) {
  const prefetch = usePrefetchProduct();

  // useMemo: build the column list once instead of on every render.
  const columns = useMemo<Column<Product>[]>(
    () => [
      {
        id: 'name',
        header: 'Product',
        sortField: 'name',
        cell: (product) => (
          <div className="min-w-32">
            <Link
              to={`/products/${product.id}`}
              // Start loading the detail page when the mouse or keyboard reaches the link.
              onMouseEnter={() => prefetch(product.id)}
              onFocus={() => prefetch(product.id)}
              className="hover:text-brand-700 focus-visible:outline-brand-600 font-medium text-slate-900 hover:underline focus-visible:outline-2"
            >
              {product.name}
            </Link>
            {/* On phones the SKU column is hidden, so show the SKU under the name instead. */}
            <div className="text-xs text-slate-500 md:hidden">{product.sku}</div>
          </div>
        ),
      },
      {
        id: 'sku',
        header: 'SKU',
        sortField: 'sku',
        hideOnMobile: true,
        cell: (product) => <code className="text-xs">{product.sku}</code>,
      },
      {
        id: 'category',
        header: 'Category',
        hideOnMobile: true,
        cell: (product) => product.categoryName,
      },
      {
        id: 'price',
        header: 'Price',
        sortField: 'price',
        align: 'right',
        cell: (product) => formatCurrency(product.price),
      },
      {
        id: 'quantity',
        header: 'Stock',
        sortField: 'quantity',
        align: 'right',
        cell: (product) => (
          <div className="flex flex-col items-end gap-1">
            <span className="tabular-nums">{formatNumber(product.quantity)}</span>
            <StockBadge product={product} />
          </div>
        ),
      },
      {
        id: 'status',
        header: 'Status',
        hideOnMobile: true,
        cell: (product) => <StatusBadge status={product.status} />,
      },
      {
        id: 'updatedAt',
        header: 'Updated',
        sortField: 'updatedAt',
        hideOnMobile: true,
        cell: (product) => formatDate(product.updatedAt),
      },
    ],
    [prefetch],
  );

  return (
    <DataTable
      caption="Products"
      columns={columns}
      rows={products}
      getRowKey={(product) => product.id}
      isLoading={isLoading}
      isFetching={isFetching}
      sort={sort}
      onSortChange={onSortChange}
      empty={empty}
    />
  );
}
