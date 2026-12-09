/**
 * PRODUCT ENDPOINTS: one function per backend URL.
 * When the real backend arrives, this is the file to adjust if its URLs differ.
 *
 * `signal` lets React Query cancel a request that is no longer needed
 * (e.g. you typed another letter in the search box before the last search finished).
 * `encodeURIComponent` makes an id safe to put inside a URL.
 */
import { http, type Paginated } from '@/lib/api';
import {
  categorySchema,
  productSchema,
  type Category,
  type Product,
  type ProductInput,
  type ProductListParams,
} from '../model/types';

export const productsApi = {
  list: (params: ProductListParams, signal?: AbortSignal): Promise<Paginated<Product>> =>
    http.getPage('/products', { query: { ...params }, schema: productSchema.array(), signal }),

  get: (id: string, signal?: AbortSignal): Promise<Product> =>
    http.get(`/products/${encodeURIComponent(id)}`, { schema: productSchema, signal }),

  create: (input: ProductInput): Promise<Product> =>
    http.post('/products', input, { schema: productSchema }),

  update: (id: string, input: ProductInput): Promise<Product> =>
    http.put(`/products/${encodeURIComponent(id)}`, input, { schema: productSchema }),

  remove: (id: string): Promise<void> => http.delete(`/products/${encodeURIComponent(id)}`),

  categories: (signal?: AbortSignal): Promise<Category[]> =>
    http.get('/categories', { schema: categorySchema.array(), signal }),
};
