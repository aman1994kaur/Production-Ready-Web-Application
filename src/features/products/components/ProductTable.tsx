import { useMemo } from 'react';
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
  empty: React.ReactNode;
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

  // Columns are stable across renders so the memoised DataTable only re-renders on data changes.
  const columns = useMemo<Column<Product>[]>(
    () => [
      {
        id: 'name',
        header: 'Product',
        sortField: 'name',
        cell: (p) => (
          <div className="min-w-32">
            <Link
              to={`/products/${p.id}`}
              onMouseEnter={() => prefetch(p.id)}
              onFocus={() => prefetch(p.id)}
              className="hover:text-brand-700 focus-visible:outline-brand-600 font-medium text-slate-900 hover:underline focus-visible:outline-2"
            >
              {p.name}
            </Link>
            <div className="text-xs text-slate-500 md:hidden">{p.sku}</div>
          </div>
        ),
      },
      {
        id: 'sku',
        header: 'SKU',
        sortField: 'sku',
        hideOnMobile: true,
        cell: (p) => <code className="text-xs">{p.sku}</code>,
      },
      { id: 'category', header: 'Category', hideOnMobile: true, cell: (p) => p.categoryName },
      {
        id: 'price',
        header: 'Price',
        sortField: 'price',
        align: 'right',
        cell: (p) => formatCurrency(p.price),
      },
      {
        id: 'quantity',
        header: 'Stock',
        sortField: 'quantity',
        align: 'right',
        cell: (p) => (
          <div className="flex flex-col items-end gap-1">
            <span className="tabular-nums">{formatNumber(p.quantity)}</span>
            <StockBadge product={p} />
          </div>
        ),
      },
      {
        id: 'status',
        header: 'Status',
        hideOnMobile: true,
        cell: (p) => <StatusBadge status={p.status} />,
      },
      {
        id: 'updatedAt',
        header: 'Updated',
        sortField: 'updatedAt',
        hideOnMobile: true,
        cell: (p) => formatDate(p.updatedAt),
      },
    ],
    [prefetch],
  );

  return (
    <DataTable
      caption="Products"
      columns={columns}
      rows={products}
      getRowKey={(p) => p.id}
      isLoading={isLoading}
      isFetching={isFetching}
      sort={sort}
      onSortChange={onSortChange}
      empty={empty}
    />
  );
}
