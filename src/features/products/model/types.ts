import { z } from 'zod';
import type { SortOrder } from '@/lib/api';

export const PRODUCT_STATUSES = ['active', 'draft', 'archived'] as const;
export type ProductStatus = (typeof PRODUCT_STATUSES)[number];

export const PRODUCT_SORT_FIELDS = ['name', 'sku', 'price', 'quantity', 'updatedAt'] as const;
export type ProductSortField = (typeof PRODUCT_SORT_FIELDS)[number];

/** Contract: a product as returned by GET /products and GET /products/:id. */
export const productSchema = z.object({
  id: z.string(),
  sku: z.string(),
  name: z.string(),
  description: z.string(),
  categoryId: z.string(),
  categoryName: z.string(),
  price: z.number(),
  quantity: z.number().int(),
  reorderLevel: z.number().int(),
  status: z.enum(PRODUCT_STATUSES),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
});
export type Product = z.infer<typeof productSchema>;

/** Contract: GET /categories. */
export const categorySchema = z.object({ id: z.string(), name: z.string() });
export type Category = z.infer<typeof categorySchema>;

/** Contract: query string accepted by GET /products. */
export interface ProductListParams {
  page: number;
  pageSize: number;
  search?: string;
  categoryId?: string;
  status?: ProductStatus;
  sortBy: ProductSortField;
  sortOrder: SortOrder;
}

/** Contract: body for POST /products and PUT /products/:id. */
export interface ProductInput {
  sku: string;
  name: string;
  description: string;
  categoryId: string;
  price: number;
  quantity: number;
  reorderLevel: number;
  status: ProductStatus;
}
