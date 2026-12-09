import { memo, type ReactNode } from 'react';
import type { SortOrder } from '@/lib/api';
import { cn } from '@/lib/utils/cn';
import { Skeleton } from './Skeleton';

export interface Column<T> {
  id: string;
  header: string;
  cell: (row: T) => ReactNode;
  /** When set, the header becomes a sort button for this field. */
  sortField?: string;
  align?: 'left' | 'right';
  /** Hide on narrow screens to keep tables usable on mobile. */
  hideOnMobile?: boolean;
}

export interface SortState {
  field: string;
  order: SortOrder;
}

interface DataTableProps<T> {
  caption: string;
  columns: Column<T>[];
  rows: T[] | undefined;
  getRowKey: (row: T) => string;
  isLoading?: boolean;
  /** True while new data loads behind stale rows (e.g. paging). */
  isFetching?: boolean;
  sort?: SortState;
  onSortChange?: (sort: SortState) => void;
  empty?: ReactNode;
  skeletonRows?: number;
}

function SortIcon({ order }: { order?: SortOrder }) {
  return (
    <span aria-hidden="true" className={cn('text-xs', order ? 'text-brand-600' : 'text-slate-300')}>
      {order === 'desc' ? '▼' : '▲'}
    </span>
  );
}

function DataTableInner<T>({
  caption,
  columns,
  rows,
  getRowKey,
  isLoading,
  isFetching,
  sort,
  onSortChange,
  empty,
  skeletonRows = 5,
}: DataTableProps<T>) {
  const cellClass = (col: Column<T>) =>
    cn(
      'px-3 py-3 sm:px-4',
      col.align === 'right' && 'text-right',
      col.hideOnMobile && 'hidden md:table-cell',
    );

  if (!isLoading && rows && rows.length === 0 && empty) return <>{empty}</>;

  return (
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
            {columns.map((col) => {
              const active = sort?.field === col.sortField;
              const ariaSort = active
                ? sort?.order === 'asc'
                  ? 'ascending'
                  : 'descending'
                : undefined;
              return (
                <th
                  key={col.id}
                  scope="col"
                  aria-sort={col.sortField ? (ariaSort ?? 'none') : undefined}
                  className={cellClass(col)}
                >
                  {col.sortField && onSortChange ? (
                    <button
                      type="button"
                      className="focus-visible:outline-brand-600 inline-flex items-center gap-1 rounded uppercase hover:text-slate-900 focus-visible:outline-2"
                      onClick={() =>
                        onSortChange({
                          field: col.sortField!,
                          order: active && sort?.order === 'asc' ? 'desc' : 'asc',
                        })
                      }
                    >
                      {col.header}
                      <SortIcon order={active ? sort?.order : undefined} />
                    </button>
                  ) : (
                    col.header
                  )}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {isLoading
            ? Array.from({ length: skeletonRows }, (_, i) => (
                <tr key={i}>
                  {columns.map((col) => (
                    <td key={col.id} className={cellClass(col)}>
                      <Skeleton className="h-4 w-full max-w-40" />
                    </td>
                  ))}
                </tr>
              ))
            : rows?.map((row) => (
                <tr key={getRowKey(row)} className="hover:bg-slate-50">
                  {columns.map((col) => (
                    <td key={col.id} className={cellClass(col)}>
                      {col.cell(row)}
                    </td>
                  ))}
                </tr>
              ))}
        </tbody>
      </table>
    </div>
  );
}

/** Generic, accessible table: sortable headers with aria-sort, skeleton rows, empty slot. */
export const DataTable = memo(DataTableInner) as typeof DataTableInner;
