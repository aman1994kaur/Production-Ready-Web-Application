# Learning guide: how this app works

This guide is for someone new to React and TypeScript. Read it alongside the code: every file
starts with a comment that explains what it does.

## 1. Words you'll see everywhere

| Word                | Meaning                                                                                                                                                                  |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Component**       | A function that returns what to show on screen (written in JSX, which looks like HTML). `function Badge() { return <span>Hi</span>; }`                                   |
| **Props**           | The inputs to a component: `<Badge tone="success">`. Inside, they arrive as one object.                                                                                  |
| **State**           | Data that changes over time. `const [open, setOpen] = useState(false)`. Calling `setOpen(true)` redraws the component.                                                   |
| **Hook**            | A function starting with `use…` that a component calls to get data or behaviour (`useState`, `useProducts`, `usePermission`). Only call hooks at the top of a component. |
| **TypeScript type** | Describes the shape of data, e.g. `interface Product { name: string; price: number }`. Catches mistakes before you run the code.                                         |
| **Zod schema**      | Like a type, but it also checks data while the app runs (API responses and form input).                                                                                  |
| **React Query**     | Library that loads server data, caches it, and gives you `data`, `isPending`, `error`.                                                                                   |
| **MSW (mock API)**  | A fake backend that runs in the browser, so the app works before the real backend exists.                                                                                |
| **Route**           | Which page is shown for which URL (`/products` → `ProductsPage`).                                                                                                        |

## 2. Read the code in this order

1. `src/main.tsx`: where the app starts.
2. `src/app/App.tsx` and `src/app/routes.tsx`: what the app is made of and which URL shows which page.
3. `src/components/ui/Button.tsx`, then `fields.tsx` and `DataTable.tsx`: small reusable building blocks.
4. `src/features/products/pages/ProductsPage.tsx`: a full page. Follow each import to see where things come from:
   - `hooks/useProductQueries.ts`: how data is loaded
   - `api/productsApi.ts`: which URL is called
   - `src/lib/api/httpClient.ts`: how the request is actually sent
5. `src/features/products/components/ProductForm.tsx`: forms and validation.
6. `src/features/auth/api/session.ts`: how login, logout and staying signed in work.
7. `src/mocks/handlers/productHandlers.ts`: the fake backend.
8. `src/app/journeys.test.tsx`: tests that use the app like a real person.

## 3. What happens when you open the Products page

```
URL /products?search=desk
   │
   ▼
ProductsPage ── useProductListParams()  reads search=desk from the URL
   │
   ├── useProducts(params)           React Query: "do I already have this? if not, fetch it"
   │      └── productsApi.list()     GET /products?search=desk
   │             └── http.getPage()  adds the token, handles errors, unwraps { data, meta }
   │                    └── fetch()  → the mock API (dev) or the real backend (production)
   │
   └── draws: loading skeleton → table of results (or an empty/error message)
```

## 4. Folder map: where does new code go?

| You are adding…                                | Put it in…                                                   |
| ---------------------------------------------- | ------------------------------------------------------------ |
| A new page or business area (e.g. Suppliers)   | `src/features/suppliers/` (copy the structure of `products`) |
| A generic visual piece (e.g. Tabs, Tooltip)    | `src/components/ui/` and export it in `index.ts`             |
| A helper with no React in it (e.g. date maths) | `src/lib/utils/`                                             |
| A reusable hook not tied to one feature        | `src/hooks/`                                                 |
| A new setting that differs per environment     | `.env.*` files and `src/config/env.ts`                       |

Inside a feature folder:

| Folder        | Holds                         | Example                |
| ------------- | ----------------------------- | ---------------------- |
| `model/`      | types, schemas, pure rules    | `types.ts`, `stock.ts` |
| `api/`        | one function per backend URL  | `productsApi.ts`       |
| `hooks/`      | React Query hooks             | `useProductQueries.ts` |
| `components/` | pieces of pages               | `ProductTable.tsx`     |
| `pages/`      | full screens used in routes   | `ProductsPage.tsx`     |
| `index.ts`    | what other folders may import |                        |

## 5. Recipe: add a new feature (e.g. "Suppliers")

1. **Types**: `src/features/suppliers/model/types.ts` with a Zod `supplierSchema` and `type Supplier`.
2. **API**: `api/suppliersApi.ts` with `list`, `get`, `create`… using `http.get/post/put/delete`.
3. **Hooks**: `hooks/useSupplierQueries.ts` with `useSuppliers()` (useQuery) and `useCreateSupplier()` (useMutation).
4. **Page**: `pages/SuppliersPage.tsx`. Use `PageHeader`, `Card`, `DataTable`, and handle loading, error and empty states.
5. **Export** the page from `src/features/suppliers/index.ts`.
6. **Route**: add `{ path: 'suppliers', element: <SuppliersPage /> }` in `src/app/routes.tsx`.
7. **Menu**: add `{ to: '/suppliers', label: 'Suppliers' }` to `NAV_ITEMS` in `AppLayout.tsx`.
8. **Mock API**: add `src/mocks/handlers/supplierHandlers.ts` and include it in `handlers/index.ts`.
9. **Test**: copy `ProductsPage.test.tsx` as a starting point.
10. Run `npm run validate`.

## 6. Switching to the real backend

1. In `.env.local` set `VITE_API_BASE_URL=https://your-backend/api` and `VITE_ENABLE_MOCKS=false`.
2. Run `npm run dev`. If a response has a different shape than expected, the browser console
   says which URL and which field. Fix the schema in that feature's `model/types.ts`.

## 7. Everyday commands

| Command            | Use it to…                                    |
| ------------------ | --------------------------------------------- |
| `npm run dev`      | run the app locally                           |
| `npm test`         | run the automated tests                       |
| `npm run lint`     | check code style and common mistakes          |
| `npm run format`   | auto-format all files                         |
| `npm run validate` | run every check before opening a pull request |
