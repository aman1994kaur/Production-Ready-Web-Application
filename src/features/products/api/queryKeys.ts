/**
 * QUERY KEYS: the names under which React Query caches product data.
 * -----------------------------------------------------------------
 * Keys are arrays, from general to specific:
 *   ['products']                            ← everything about products
 *   ['products', 'list', {page: 1, ...}]     ← one particular page of the list
 *   ['products', 'detail', 'prd_0001']       ← one product
 *
 * Because they nest, "invalidate ['products', 'list']" marks EVERY list page as out of date
 * in one call (we do that after creating/editing/deleting a product).
 */
import type { ProductListParams } from '../model/types';

export const productKeys = {
  all: ['products'] as const,
  lists: () => ['products', 'list'] as const,
  list: (params: ProductListParams) => ['products', 'list', params] as const,
  detail: (id: string) => ['products', 'detail', id] as const,
  categories: ['categories'] as const,
};
