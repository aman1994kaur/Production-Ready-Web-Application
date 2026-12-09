/**
 * LIST SETTINGS STORED IN THE URL
 * -------------------------------
 * The current search, filters, sort and page live in the address bar, e.g.
 *   /products?search=desk&status=active&page=2
 *
 * Why the URL instead of useState?
 *   - refreshing the page keeps your view
 *   - you can copy the link and send it to someone
 *   - the browser's Back button undoes a filter change
 *
 * This hook reads those values (with safe defaults) and gives an `update` function to change them.
 */
import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router';
import type { SortOrder } from '@/lib/api';
import { readInt, readOption } from '@/lib/utils/searchParams';
import { PRODUCT_SORT_FIELDS, PRODUCT_STATUSES, type ProductListParams } from '../model/types';

export const PAGE_SIZES = [10, 20, 50];
const SORT_ORDERS: SortOrder[] = ['asc', 'desc'];

// Used when the URL doesn't say otherwise. Default values are left out of the URL to keep it short.
const DEFAULTS = { page: 1, pageSize: 10, sortBy: 'updatedAt', sortOrder: 'desc' } as const;

export function useProductListParams() {
  const [searchParams, setSearchParams] = useSearchParams();

  // Read the URL into a typed object. useMemo: only re-calculate when the URL changes.
  const params: ProductListParams = useMemo(
    () => ({
      page: readInt(searchParams, 'page', DEFAULTS.page),
      pageSize: readInt(searchParams, 'pageSize', DEFAULTS.pageSize, 100),
      search: searchParams.get('search') || undefined,
      categoryId: searchParams.get('categoryId') || undefined,
      status: readOption(searchParams, 'status', PRODUCT_STATUSES),
      sortBy: readOption(searchParams, 'sortBy', PRODUCT_SORT_FIELDS) ?? DEFAULTS.sortBy,
      sortOrder: readOption(searchParams, 'sortOrder', SORT_ORDERS) ?? DEFAULTS.sortOrder,
    }),
    [searchParams],
  );

  /**
   * Change some settings, e.g. update({ status: 'active' }).
   * Changing anything except the page goes back to page 1 (page 5 of the old results may not exist).
   */
  const update = useCallback(
    (changes: Partial<ProductListParams>) => {
      setSearchParams(
        (current) => {
          const next = new URLSearchParams(current);
          for (const [key, value] of Object.entries(changes)) {
            const isDefault = DEFAULTS[key as keyof typeof DEFAULTS] === value;
            if (value === undefined || value === '' || isDefault) next.delete(key);
            else next.set(key, String(value));
          }
          if (!('page' in changes)) next.delete('page');
          return next;
        },
        { replace: true }, // don't add a browser-history entry for every key press
      );
    },
    [setSearchParams],
  );

  /** Clear every filter. */
  const reset = useCallback(() => setSearchParams({}, { replace: true }), [setSearchParams]);

  const hasActiveFilters = Boolean(params.search || params.categoryId || params.status);

  return { params, update, reset, hasActiveFilters };
}
