# API contracts

The frontend is written against these contracts. The MSW handlers in `src/mocks/handlers` implement
them exactly, so the real backend can replace the mocks by matching this document.
TypeScript types and runtime Zod schemas live next to each feature (`src/features/*/model/types.ts`).

Base URL: `VITE_API_BASE_URL` (e.g. `https://api.stockpilot.example.com/v1`). All bodies are JSON.

## Conventions

### Success envelope

```json
{ "data": <payload>, "meta": { "page": 1, "pageSize": 10, "totalItems": 42, "totalPages": 5 } }
```

`meta` is present only on paginated list endpoints. The client also accepts a bare payload (no
`data` wrapper) for non-list endpoints, in case the backend chooses not to envelope.

### Error envelope

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Please fix the highlighted fields.",
    "details": { "sku": ["This SKU is already in use"] }
  }
}
```

- `code`: machine-readable string. Standard codes: `UNAUTHORIZED`, `FORBIDDEN`, `NOT_FOUND`,
  `VALIDATION_ERROR`, `CONFLICT`, `RATE_LIMITED`, `SERVER_ERROR`. Domain codes are allowed.
- `message`: safe to show to end users.
- `details` (optional): field name → messages. Field names match the request body keys; the
  forms map them directly onto inputs.

Status codes: `200` OK, `201` created, `204` no content, `401` missing/expired token,
`403` not allowed, `404` not found, `409` conflict, `422` validation, `429` rate limit, `5xx` server.

### Authentication

`Authorization: Bearer <accessToken>` on every endpoint except `/auth/login` and `/auth/refresh`.
On `401` the client calls `/auth/refresh` once (shared by concurrent requests), then retries the
original request. If refreshing fails, the user is signed out and sent to `/login`.

## Auth

| Method | Path            | Body                  | Response `data`          |
| ------ | --------------- | --------------------- | ------------------------ |
| POST   | `/auth/login`   | `{ email, password }` | `AuthResponse`           |
| POST   | `/auth/refresh` | `{ refreshToken }`    | `AuthResponse` (rotated) |
| POST   | `/auth/logout`  | `{ refreshToken }`    | `204`                    |
| GET    | `/auth/me`      | –                     | `User`                   |

```ts
interface AuthResponse {
  accessToken: string; // opaque to the client
  refreshToken: string; // single-use; a new one comes back on each refresh
  expiresIn: number; // access-token lifetime, seconds
  user: User;
}
interface User {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'manager' | 'viewer';
}
```

Bad credentials → `401` with code `INVALID_CREDENTIALS`.

## Products

| Method | Path            | Permission        | Body           | Response `data`      |
| ------ | --------------- | ----------------- | -------------- | -------------------- |
| GET    | `/products`     | `products:read`   | –              | `Product[]` + `meta` |
| GET    | `/products/:id` | `products:read`   | –              | `Product`            |
| POST   | `/products`     | `products:write`  | `ProductInput` | `Product` (`201`)    |
| PUT    | `/products/:id` | `products:write`  | `ProductInput` | `Product`            |
| DELETE | `/products/:id` | `products:delete` | –              | `204`                |
| GET    | `/categories`   | `products:read`   | –              | `Category[]`         |

`GET /products` query parameters (all optional):

| Param        | Type                                                    | Default     |
| ------------ | ------------------------------------------------------- | ----------- |
| `page`       | integer ≥ 1                                             | `1`         |
| `pageSize`   | integer 1–100                                           | `10`        |
| `search`     | string, matches name or SKU (case-insensitive)          | –           |
| `categoryId` | string                                                  | –           |
| `status`     | `active` \| `draft` \| `archived`                       | –           |
| `sortBy`     | `name` \| `sku` \| `price` \| `quantity` \| `updatedAt` | `updatedAt` |
| `sortOrder`  | `asc` \| `desc`                                         | `desc`      |

```ts
interface Product {
  id: string;
  sku: string; // unique, /^[A-Z0-9-]{3,20}$/
  name: string;
  description: string;
  categoryId: string;
  categoryName: string; // denormalised for list display
  price: number; // major currency units (USD), 2 decimals
  quantity: number; // integer ≥ 0
  reorderLevel: number; // integer ≥ 0
  status: 'active' | 'draft' | 'archived';
  createdAt: string; // ISO 8601
  updatedAt: string; // ISO 8601
}
type ProductInput = Omit<Product, 'id' | 'categoryName' | 'createdAt' | 'updatedAt'>;
interface Category {
  id: string;
  name: string;
}
```

Duplicate SKU → `422` with `details.sku`.

## Dashboard

`GET /dashboard/summary` (`dashboard:read`)

```ts
interface DashboardSummary {
  totalProducts: number; // excludes archived
  activeProducts: number;
  totalInventoryValue: number; // Σ price × quantity, excludes archived
  lowStockCount: number; // 0 < quantity ≤ reorderLevel
  outOfStockCount: number; // quantity = 0
  categoryBreakdown: {
    categoryId: string;
    categoryName: string;
    productCount: number;
    inventoryValue: number;
  }[];
  lowStockProducts: Product[]; // most urgent first, max 6
}
```

## Permissions

| Role    | dashboard:read | products:read | products:write | products:delete |
| ------- | :------------: | :-----------: | :------------: | :-------------: |
| admin   |       ✓        |       ✓       |       ✓        |        ✓        |
| manager |       ✓        |       ✓       |       ✓        |                 |
| viewer  |       ✓        |       ✓       |                |                 |

The frontend uses these only to shape the UI. The backend must enforce them.
