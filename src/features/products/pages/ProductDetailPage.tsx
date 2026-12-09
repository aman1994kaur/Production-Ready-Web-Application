/**
 * PRODUCT DETAIL PAGE (/products/:id)
 * Shows one product, with Edit and Delete buttons for users who are allowed to use them.
 * `:id` in the route becomes `useParams().id`.
 */
import { useState, type ReactNode } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { PageHeader } from '@/components/layout/PageHeader';
import {
  Button,
  buttonClasses,
  Card,
  ConfirmDialog,
  EmptyState,
  ErrorState,
  Skeleton,
} from '@/components/ui';
import { usePermission } from '@/features/auth';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { isApiError } from '@/lib/api';
import { formatCurrency, formatDate, formatNumber } from '@/lib/utils/format';
import { StatusBadge, StockBadge } from '../components/ProductBadges';
import { useDeleteProduct, useProduct } from '../hooks/useProductQueries';

/** Grey placeholder in the same shape as the real page, shown while loading. */
function LoadingSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading product">
      <Skeleton className="mb-2 h-4 w-24" />
      <Skeleton className="mb-6 h-8 w-64" />
      <Card className="grid gap-6 p-6 sm:grid-cols-2">
        {[1, 2, 3, 4, 5, 6].map((n) => (
          <div key={n} className="space-y-2">
            <Skeleton className="h-3 w-20" />
            <Skeleton className="h-5 w-40" />
          </div>
        ))}
      </Card>
    </div>
  );
}

export function ProductDetailPage() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const { data: product, error, isPending, refetch } = useProduct(id);
  const deleteProduct = useDeleteProduct();
  const canEdit = usePermission('products:write');
  const canDelete = usePermission('products:delete');
  const [confirmOpen, setConfirmOpen] = useState(false);
  useDocumentTitle(product?.name ?? 'Product');

  // ---- Loading ----
  if (isPending) return <LoadingSkeleton />;

  // ---- Error: "not found" gets its own friendly message ----
  if (error) {
    if (isApiError(error) && error.isNotFound) {
      return (
        <EmptyState
          title="Product not found"
          description="It may have been deleted or the link is incorrect."
          action={
            <Link to="/products" className={buttonClasses('secondary', 'sm')}>
              Back to products
            </Link>
          }
        />
      );
    }
    return (
      <ErrorState error={error} title="Couldn't load product" onRetry={() => void refetch()} />
    );
  }

  // ---- Success ----
  const handleDelete = () => {
    deleteProduct.mutate(product.id, {
      onSuccess: () => navigate('/products', { replace: true }),
      onSettled: () => setConfirmOpen(false), // runs after success OR failure
    });
  };

  const details: { label: string; value: ReactNode }[] = [
    { label: 'SKU', value: <code>{product.sku}</code> },
    { label: 'Category', value: product.categoryName },
    { label: 'Price', value: formatCurrency(product.price) },
    { label: 'Status', value: <StatusBadge status={product.status} /> },
    {
      label: 'Quantity on hand',
      value: (
        <span className="flex items-center gap-2">
          {formatNumber(product.quantity)} <StockBadge product={product} />
        </span>
      ),
    },
    { label: 'Reorder level', value: formatNumber(product.reorderLevel) },
    { label: 'Inventory value', value: formatCurrency(product.price * product.quantity) },
    { label: 'Last updated', value: formatDate(product.updatedAt, true) },
  ];

  return (
    <>
      <PageHeader
        breadcrumb={
          <Link to="/products" className="hover:text-slate-800 hover:underline">
            ← Products
          </Link>
        }
        title={product.name}
        actions={
          <>
            {canDelete && (
              <Button variant="secondary" onClick={() => setConfirmOpen(true)}>
                Delete
              </Button>
            )}
            {canEdit && (
              <Link to={`/products/${product.id}/edit`} className={buttonClasses('primary')}>
                Edit
              </Link>
            )}
          </>
        }
      />

      <Card className="p-6">
        {/* <dl> = "description list": the right HTML for label/value pairs */}
        <dl className="grid gap-x-6 gap-y-5 sm:grid-cols-2 lg:grid-cols-4">
          {details.map((item) => (
            <div key={item.label}>
              <dt className="text-xs font-medium tracking-wide text-slate-500 uppercase">
                {item.label}
              </dt>
              <dd className="mt-1 text-sm text-slate-900">{item.value}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-6 border-t border-slate-200 pt-5">
          <h2 className="text-xs font-medium tracking-wide text-slate-500 uppercase">
            Description
          </h2>
          <p className="mt-1 text-sm whitespace-pre-line text-slate-700">
            {product.description || 'No description.'}
          </p>
        </div>
      </Card>

      <ConfirmDialog
        open={confirmOpen}
        title="Delete product?"
        description={
          <>
            <strong>{product.name}</strong> will be permanently removed. This cannot be undone.
          </>
        }
        confirmLabel="Delete product"
        destructive
        loading={deleteProduct.isPending}
        onConfirm={handleDelete}
        onCancel={() => setConfirmOpen(false)}
      />
    </>
  );
}
