/**
 * DATA TABLE: a reusable table for any kind of row (products, orders, users...).
 * -----------------------------------------------------------------------------
 * You describe the columns once, and the table draws the header, rows, loading skeleton
 * and empty state:
 *
 *   const columns: Column<Product>[] = [
 *     { id: 'name',  header: 'Name',  cell: (p) => p.name, sortField: 'name' },
 *     { id: 'price', header: 'Price', cell: (p) => formatCurrency(p.price), align: 'right' },
 *   ];
 *   <DataTable caption="Products" columns={columns} rows={products} getRowKey={(p) => p.id} />
 *
 * `<T>` is a TypeScript "generic": a placeholder for the row type. With rows of Product,
 * TypeScript knows `cell` receives a Product.
 */
import type { ReactNode } from 'react';
import type { SortOrder } from '@/lib/api';
import { cn } from '@/lib/utils/cn';
import { Skeleton } from './Skeleton';

export interface Column<T> {
  id: string;
  header: string;
  /** How to draw this column's cell for one row. */
  cell: (row: T) => ReactNode;
  /** If set, the header becomes a button that sorts by this field. */
  sortField?: string;
  align?: 'left' | 'right';
  /** Hide this column on small (phone) screens. */
  hideOnMobile?: boolean;
}

export interface SortState {
  field: string;
  order: SortOrder;
}

interface DataTableProps<T> {
  caption: string; // describes the table for screen readers
  columns: Column<T>[];
  rows: T[] | undefined;
  getRowKey: (row: T) => string; // React needs a unique key per row
  isLoading?: boolean; // first load: show skeleton rows
  isFetching?: boolean; // loading a new page while old rows are visible: fade them
  sort?: SortState;
  onSortChange?: (sort: SortState) => void;
  empty?: ReactNode; // what to show when there are no rows
}

export function DataTable<T>({
  caption,
  columns,
  rows,
  getRowKey,
  isLoading,
  isFetching,
  sort,
  onSortChange,
  empty,
}: DataTableProps<T>) {
  // Finished loading and nothing to show → render the empty state instead of an empty table.
  if (!isLoading && rows && rows.length === 0 && empty) return <>{empty}</>;

  const cellClass = (column: Column<T>) =>
    cn(
      'px-3 py-3 sm:px-4',
      column.align === 'right' && 'text-right',
      column.hideOnMobile && 'hidden md:table-cell',
    );

  /** Clicking a header: first click sorts A→Z, clicking the same header again flips the order. */
  const handleSortClick = (field: string) => {
    const isSameField = sort?.field === field;
    onSortChange?.({ field, order: isSameField && sort?.order === 'asc' ? 'desc' : 'asc' });
  };

  return (
    // overflow-x-auto: on narrow screens the table scrolls sideways instead of breaking the layout
    <div className="overflow-x-auto">
      <table
        aria-busy={isLoading || isFetching || undefined}
        className={cn(
          'min-w-full text-sm transition-opacity',
          isFetching && !isLoading && 'opacity-60',
        )}
      >
        <caption className="sr-only">{caption}</caption>

        <thead className="border-b border-slate-200 bg-slate-50 text-left text-xs font-semibold tracking-wide text-slate-600 uppercase">
          <tr>
            {columns.map((column) => {
              const isSorted = sort?.field === column.sortField;
              // aria-sort tells screen readers how the column is currently sorted.
              const ariaSort = !column.sortField
                ? undefined
                : !isSorted
                  ? 'none'
                  : sort?.order === 'asc'
                    ? 'ascending'
                    : 'descending';

              return (
                <th key={column.id} scope="col" aria-sort={ariaSort} className={cellClass(column)}>
                  {column.sortField && onSortChange ? (
                    <button
                      type="button"
                      onClick={() => handleSortClick(column.sortField!)}
                      className="focus-visible:outline-brand-600 inline-flex items-center gap-1 rounded uppercase hover:text-slate-900 focus-visible:outline-2"
                    >
                      {column.header}
                      <span
                        aria-hidden="true"
                        className={isSorted ? 'text-brand-600' : 'text-slate-300'}
                      >
                        {isSorted && sort?.order === 'desc' ? '▼' : '▲'}
                      </span>
                    </button>
                  ) : (
                    column.header
                  )}
                </th>
              );
            })}
          </tr>
        </thead>

        <tbody className="divide-y divide-slate-100">
          {isLoading
            ? // 5 rows of grey placeholders while the first page loads
              [1, 2, 3, 4, 5].map((n) => (
                <tr key={n}>
                  {columns.map((column) => (
                    <td key={column.id} className={cellClass(column)}>
                      <Skeleton className="h-4 w-full max-w-40" />
                    </td>
                  ))}
                </tr>
              ))
            : rows?.map((row) => (
                <tr key={getRowKey(row)} className="hover:bg-slate-50">
                  {columns.map((column) => (
                    <td key={column.id} className={cellClass(column)}>
                      {column.cell(row)}
                    </td>
                  ))}
                </tr>
              ))}
        </tbody>
      </table>
    </div>
  );
}
