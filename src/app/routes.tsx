/**
 * ROUTES: which page is shown for which URL.
 * -----------------------------------------
 *   /login                → LoginPage                     (public)
 *   /                     → DashboardPage                 (signed in)
 *   /products             → ProductsPage                  (signed in)
 *   /products/new         → ProductCreatePage             (needs products:write)
 *   /products/:id         → ProductDetailPage             (signed in)
 *   /products/:id/edit    → ProductEditPage               (needs products:write)
 *   anything else         → NotFoundPage
 *
 * Children are shown inside their parent's <Outlet />, so every signed-in page
 * appears inside AppLayout (sidebar + header).
 *
 * CODE SPLITTING: `lazy(() => import(...))` means a page's code is only downloaded the
 * first time someone visits it, which keeps the first load small and fast.
 * (`.then((m) => ({ default: m.X }))` is needed because `lazy` expects a default export.)
 */
import { lazy } from 'react';
import { Navigate, type RouteObject } from 'react-router';
import { AppLayout } from '@/components/layout/AppLayout';
import { LoginPage, RequireAuth, RequirePermission } from '@/features/auth';
import { NotFoundPage } from '@/pages/NotFoundPage';
import { RouteErrorPage } from '@/pages/RouteErrorPage';

const DashboardPage = lazy(() =>
  import('@/features/dashboard').then((m) => ({ default: m.DashboardPage })),
);
const ProductsPage = lazy(() =>
  import('@/features/products').then((m) => ({ default: m.ProductsPage })),
);
const ProductDetailPage = lazy(() =>
  import('@/features/products').then((m) => ({ default: m.ProductDetailPage })),
);
const ProductCreatePage = lazy(() =>
  import('@/features/products').then((m) => ({ default: m.ProductCreatePage })),
);
const ProductEditPage = lazy(() =>
  import('@/features/products').then((m) => ({ default: m.ProductEditPage })),
);

export const routes: RouteObject[] = [
  {
    // If any page crashes, show RouteErrorPage instead of a blank screen.
    errorElement: <RouteErrorPage />,
    children: [
      { path: '/login', element: <LoginPage /> },
      {
        path: '/',
        element: (
          <RequireAuth>
            <AppLayout />
          </RequireAuth>
        ),
        children: [
          { index: true, element: <DashboardPage /> },
          {
            path: 'products',
            children: [
              { index: true, element: <ProductsPage /> },
              {
                // Pages inside this group need permission to edit products.
                element: <RequirePermission permission="products:write" />,
                children: [
                  { path: 'new', element: <ProductCreatePage /> },
                  { path: ':id/edit', element: <ProductEditPage /> },
                ],
              },
              { path: ':id', element: <ProductDetailPage /> },
            ],
          },
          { path: 'dashboard', element: <Navigate to="/" replace /> },
          { path: '*', element: <NotFoundPage /> },
        ],
      },
    ],
  },
];
