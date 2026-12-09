/**
 * PRODUCT TYPES AND SCHEMAS (the "contract" with the backend)
 * ----------------------------------------------------------
 * These describe exactly what the backend sends and receives for products.
 * The same shapes are documented in docs/api-contracts.md and implemented by the mock API.
 * If the real backend changes a field, update it here and TypeScript will point at every
 * place in the app that needs to change.
 */
import { z } from 'zod';
import type { SortOrder } from '@/lib/api';

export const PRODUCT_STATUSES = ['active', 'draft', 'archived'] as const;
export type ProductStatus = (typeof PRODUCT_STATUSES)[number];

export const PRODUCT_SORT_FIELDS = ['name', 'sku', 'price', 'quantity', 'updatedAt'] as const;
export type ProductSortField = (typeof PRODUCT_SORT_FIELDS)[number];

/** One product, as returned by GET /products and GET /products/:id. */
export const productSchema = z.object({
  id: z.string(),
  sku: z.string(), // "Stock Keeping Unit": the product's unique code, e.g. "FUR-1027"
  name: z.string(),
  description: z.string(),
  categoryId: z.string(),
  categoryName: z.string(),
  price: z.number(),
  quantity: z.number().int(), // how many are in stock
  reorderLevel: z.number().int(), // when stock falls to this number, it's time to reorder
  status: z.enum(PRODUCT_STATUSES),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
});
export type Product = z.infer<typeof productSchema>;

/** A product category, as returned by GET /categories. */
export const categorySchema = z.object({ id: z.string(), name: z.string() });
export type Category = z.infer<typeof categorySchema>;

/** The search/filter/sort/page options we send to GET /products as a query string. */
export interface ProductListParams {
  page: number;
  pageSize: number;
  search?: string;
  categoryId?: string;
  status?: ProductStatus;
  sortBy: ProductSortField;
  sortOrder: SortOrder;
}

/** The body we send to create (POST) or update (PUT) a product. */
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
