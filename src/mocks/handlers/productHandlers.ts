/**
 * MOCK PRODUCT ENDPOINTS: list (search/filter/sort/paginate), get, create, update, delete,
 * plus the categories list. Each handler first checks the token and the user's permission,
 * exactly like the real backend must, so the frontend's error handling gets exercised too.
 */
import { delay, http } from 'msw';
import type { Role } from '@/features/auth';
import { hasPermission, type Permission } from '@/features/auth';
import type { Product, ProductInput } from '@/features/products';
import { userFromRequest } from '../auth';
import { db, findProduct, nextId, saveDb } from '../db';
import { api, fail, ok } from '../utils';

type Guard = { ok: true; role: Role } | { ok: false; response: Response };

/** Mirrors what the backend must do: authenticate, then authorise. */
function guard(request: Request, permission: Permission): Guard {
  const user = userFromRequest(request);
  if (!user) return { ok: false, response: fail(401, 'UNAUTHORIZED', 'Authentication required.') };
  if (!hasPermission(user.role, permission)) {
    return {
      ok: false,
      response: fail(403, 'FORBIDDEN', 'You do not have permission to perform this action.'),
    };
  }
  return { ok: true, role: user.role };
}

function validateInput(input: Partial<ProductInput>, ignoreId?: string) {
  const details: Record<string, string[]> = {};
  if (!input.name || input.name.trim().length < 2)
    details.name = ['Name must be at least 2 characters'];
  if (!input.sku) details.sku = ['SKU is required'];
  else if (db.products.some((p) => p.sku === input.sku && p.id !== ignoreId))
    details.sku = ['This SKU is already in use'];
  if (!db.categories.some((c) => c.id === input.categoryId))
    details.categoryId = ['Unknown category'];
  if (typeof input.price !== 'number' || input.price < 0)
    details.price = ['Price must be zero or more'];
  if (!Number.isInteger(input.quantity) || (input.quantity ?? -1) < 0)
    details.quantity = ['Quantity must be a whole number ≥ 0'];
  return details;
}

const SORTABLE: (keyof Product)[] = ['name', 'sku', 'price', 'quantity', 'updatedAt'];

export const productHandlers = [
  http.get(api('/categories'), async ({ request }) => {
    await delay();
    const g = guard(request, 'products:read');
    return g.ok ? ok(db.categories) : g.response;
  }),

  http.get(api('/products'), async ({ request }) => {
    await delay();
    const g = guard(request, 'products:read');
    if (!g.ok) return g.response;

    const url = new URL(request.url);
    const page = Math.max(1, Number(url.searchParams.get('page')) || 1);
    const pageSize = Math.min(100, Math.max(1, Number(url.searchParams.get('pageSize')) || 10));
    const search = url.searchParams.get('search')?.toLowerCase().trim();
    const categoryId = url.searchParams.get('categoryId');
    const status = url.searchParams.get('status');
    const sortByParam = url.searchParams.get('sortBy') as keyof Product | null;
    const sortBy = sortByParam && SORTABLE.includes(sortByParam) ? sortByParam : 'updatedAt';
    const dir = url.searchParams.get('sortOrder') === 'asc' ? 1 : -1;

    const filtered = db.products
      .filter(
        (p) =>
          !search || p.name.toLowerCase().includes(search) || p.sku.toLowerCase().includes(search),
      )
      .filter((p) => !categoryId || p.categoryId === categoryId)
      .filter((p) => !status || p.status === status)
      .sort((a, b) => (a[sortBy] < b[sortBy] ? -dir : a[sortBy] > b[sortBy] ? dir : 0));

    const totalItems = filtered.length;
    const items = filtered.slice((page - 1) * pageSize, page * pageSize);
    return ok(items, {
      meta: { page, pageSize, totalItems, totalPages: Math.ceil(totalItems / pageSize) },
    });
  }),

  http.get(api('/products/:id'), async ({ request, params }) => {
    await delay();
    const g = guard(request, 'products:read');
    if (!g.ok) return g.response;
    const product = findProduct(String(params.id));
    return product ? ok(product) : fail(404, 'NOT_FOUND', 'Product not found.');
  }),

  http.post(api('/products'), async ({ request }) => {
    await delay();
    const g = guard(request, 'products:write');
    if (!g.ok) return g.response;
    const input = (await request.json()) as ProductInput;
    const details = validateInput(input);
    if (Object.keys(details).length)
      return fail(422, 'VALIDATION_ERROR', 'Please fix the highlighted fields.', details);
    const now = new Date().toISOString();
    const category = db.categories.find((c) => c.id === input.categoryId)!;
    const product: Product = {
      ...input,
      id: nextId('prd'),
      categoryName: category.name,
      createdAt: now,
      updatedAt: now,
    };
    db.products.unshift(product);
    saveDb();
    return ok(product, { status: 201 });
  }),

  http.put(api('/products/:id'), async ({ request, params }) => {
    await delay();
    const g = guard(request, 'products:write');
    if (!g.ok) return g.response;
    const existing = findProduct(String(params.id));
    if (!existing) return fail(404, 'NOT_FOUND', 'Product not found.');
    const input = (await request.json()) as ProductInput;
    const details = validateInput(input, existing.id);
    if (Object.keys(details).length)
      return fail(422, 'VALIDATION_ERROR', 'Please fix the highlighted fields.', details);
    const category = db.categories.find((c) => c.id === input.categoryId)!;
    Object.assign(existing, input, {
      categoryName: category.name,
      updatedAt: new Date().toISOString(),
    });
    return ok(existing);
  }),

  http.delete(api('/products/:id'), async ({ request, params }) => {
    await delay();
    const g = guard(request, 'products:delete');
    if (!g.ok) return g.response;
    const before = db.products.length;
    db.products = db.products.filter((p) => p.id !== params.id);
    saveDb();
    return db.products.length < before
      ? new Response(null, { status: 204 })
      : fail(404, 'NOT_FOUND', 'Product not found.');
  }),
];
