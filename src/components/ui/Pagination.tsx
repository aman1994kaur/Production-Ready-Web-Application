/**
 * PAGINATION: "Showing 1–10 of 42", a rows-per-page picker, and Prev/Next buttons.
 * It doesn't load anything itself; it just tells the parent which page was chosen.
 */
import type { PaginationMeta } from '@/lib/api';
import { formatNumber } from '@/lib/utils/format';
import { Button } from './Button';
import { Select } from './fields';

interface PaginationProps {
  meta: PaginationMeta;
  onPageChange: (page: number) => void;
  onPageSizeChange: (pageSize: number) => void;
  pageSizeOptions: readonly number[];
}

export function Pagination({
  meta,
  onPageChange,
  onPageSizeChange,
  pageSizeOptions,
}: PaginationProps) {
  const { page, pageSize, totalItems, totalPages } = meta;
  // Which item numbers are on this page, e.g. page 2 of size 10 → items 11 to 20.
  const firstItem = totalItems === 0 ? 0 : (page - 1) * pageSize + 1;
  const lastItem = Math.min(page * pageSize, totalItems);

  return (
    <nav
      aria-label="Pagination"
      className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
    >
      {/* aria-live="polite": screen readers read this out when it changes */}
      <p className="text-sm text-slate-600" aria-live="polite">
        Showing <strong>{formatNumber(firstItem)}</strong>–<strong>{formatNumber(lastItem)}</strong>{' '}
        of <strong>{formatNumber(totalItems)}</strong>
      </p>

      <div className="flex items-center gap-2">
        <label className="flex items-center gap-2 text-sm text-slate-600">
          Rows
          <Select
            className="h-8 w-20"
            value={pageSize}
            onChange={(e) => onPageSizeChange(Number(e.target.value))}
          >
            {pageSizeOptions.map((size) => (
              <option key={size} value={size}>
                {size}
              </option>
            ))}
          </Select>
        </label>

        <Button
          variant="secondary"
          size="sm"
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
          aria-label="Previous page"
        >
          ‹ Prev
        </Button>
        <span className="text-sm text-slate-600">
          Page {page} of {Math.max(totalPages, 1)}
        </span>
        <Button
          variant="secondary"
          size="sm"
          onClick={() => onPageChange(page + 1)}
          disabled={page >= totalPages}
          aria-label="Next page"
        >
          Next ›
        </Button>
      </div>
    </nav>
  );
}
