import { lazy } from 'react';
import { Navigate, type RouteObject } from 'react-router';
import { AppLayout } from '@/components/layout/AppLayout';
import { LoginPage, RequireAuth, RequirePermission } from '@/features/auth';
import { NotFoundPage } from '@/pages/NotFoundPage';
import { RouteErrorPage } from '@/pages/RouteErrorPage';

// Route-level code splitting: each feature is its own chunk, loaded on first visit.
// Auth stays in the main bundle because the guards are needed before anything renders.
const DashboardPage = lazy(() =>
  import('@/features/dashboard').then((m) => ({ default: m.DashboardPage })),
);
const products = () => import('@/features/products');
const ProductsPage = lazy(() => products().then((m) => ({ default: m.ProductsPage })));
const ProductDetailPage = lazy(() => products().then((m) => ({ default: m.ProductDetailPage })));
const ProductCreatePage = lazy(() => products().then((m) => ({ default: m.ProductCreatePage })));
const ProductEditPage = lazy(() => products().then((m) => ({ default: m.ProductEditPage })));

export const routes: RouteObject[] = [
  {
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
