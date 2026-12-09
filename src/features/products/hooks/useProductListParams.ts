import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router';
import type { SortOrder } from '@/lib/api';
import { readEnum, readInt } from '@/lib/utils/searchParams';
import { PRODUCT_SORT_FIELDS, PRODUCT_STATUSES, type ProductListParams } from '../model/types';

export const PAGE_SIZES = [10, 20, 50] as const;
const SORT_ORDERS: readonly SortOrder[] = ['asc', 'desc'];

const DEFAULTS = { page: 1, pageSize: 10, sortBy: 'updatedAt', sortOrder: 'desc' } as const;

/**
 * List state (filters, sort, page) lives in the URL rather than a store:
 * links are shareable, back/forward works, and a refresh keeps the view.
 */
export function useProductListParams() {
  const [searchParams, setSearchParams] = useSearchParams();

  const params: ProductListParams = useMemo(
    () => ({
      page: readInt(searchParams, 'page', DEFAULTS.page),
      pageSize: readInt(searchParams, 'pageSize', DEFAULTS.pageSize, { max: 100 }),
      search: searchParams.get('search')?.trim() || undefined,
      categoryId: searchParams.get('categoryId') || undefined,
      status: readEnum(searchParams, 'status', PRODUCT_STATUSES),
      sortBy: readEnum(searchParams, 'sortBy', PRODUCT_SORT_FIELDS, DEFAULTS.sortBy),
      sortOrder: readEnum(searchParams, 'sortOrder', SORT_ORDERS, DEFAULTS.sortOrder),
    }),
    [searchParams],
  );

  /** Merge updates into the URL. Any change other than `page` resets to page 1. */
  const update = useCallback(
    (changes: Partial<ProductListParams>) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          for (const [key, value] of Object.entries(changes)) {
            const isDefault = DEFAULTS[key as keyof typeof DEFAULTS] === value;
            if (value === undefined || value === '' || isDefault) next.delete(key);
            else next.set(key, String(value));
          }
          if (!('page' in changes)) next.delete('page');
          return next;
        },
        { replace: true },
      );
    },
    [setSearchParams],
  );

  const reset = useCallback(() => setSearchParams({}, { replace: true }), [setSearchParams]);

  const hasActiveFilters = Boolean(params.search || params.categoryId || params.status);

  return { params, update, reset, hasActiveFilters };
}
