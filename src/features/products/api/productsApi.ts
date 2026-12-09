import { http, type Paginated } from '@/lib/api';
import {
  categorySchema,
  productSchema,
  type Category,
  type Product,
  type ProductInput,
  type ProductListParams,
} from '../model/types';

const productListSchema = productSchema.array();
const categoryListSchema = categorySchema.array();

export const productsApi = {
  list: (params: ProductListParams, signal?: AbortSignal): Promise<Paginated<Product>> =>
    http.getPage('/products', { query: { ...params }, schema: productListSchema, signal }),
  get: (id: string, signal?: AbortSignal): Promise<Product> =>
    http.get(`/products/${encodeURIComponent(id)}`, { schema: productSchema, signal }),
  create: (input: ProductInput): Promise<Product> =>
    http.post('/products', input, { schema: productSchema }),
  update: (id: string, input: ProductInput): Promise<Product> =>
    http.put(`/products/${encodeURIComponent(id)}`, input, { schema: productSchema }),
  remove: (id: string): Promise<void> => http.delete(`/products/${encodeURIComponent(id)}`),
  categories: (signal?: AbortSignal): Promise<Category[]> =>
    http.get('/categories', { schema: categoryListSchema, signal }),
};
