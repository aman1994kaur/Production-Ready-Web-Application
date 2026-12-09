import { useState } from 'react';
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

function DetailSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading product">
      <Skeleton className="mb-2 h-4 w-24" />
      <Skeleton className="mb-6 h-8 w-64" />
      <Card className="grid gap-6 p-6 sm:grid-cols-2">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="space-y-2">
            <Skeleton className="h-3 w-20" />
            <Skeleton className="h-5 w-40" />
          </div>
        ))}
      </Card>
    </div>
  );
}

const backLink = (
  <Link to="/products" className="hover:text-slate-800 hover:underline">
    ← Products
  </Link>
);

export function ProductDetailPage() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const { data: product, error, isPending, refetch } = useProduct(id);
  const deleteMutation = useDeleteProduct();
  const canWrite = usePermission('products:write');
  const canDelete = usePermission('products:delete');
  const [confirmOpen, setConfirmOpen] = useState(false);
  useDocumentTitle(product?.name ?? 'Product');

  if (isPending) return <DetailSkeleton />;

  if (error) {
    return isApiError(error) && error.isNotFound ? (
      <EmptyState
        title="Product not found"
        description="It may have been deleted or the link is incorrect."
        action={
          <Link to="/products" className={buttonClasses('secondary', 'sm')}>
            Back to products
          </Link>
        }
      />
    ) : (
      <ErrorState error={error} title="Couldn't load product" onRetry={() => void refetch()} />
    );
  }

  const handleDelete = () =>
    deleteMutation.mutate(product.id, {
      onSuccess: () => navigate('/products', { replace: true }),
      onSettled: () => setConfirmOpen(false),
    });

  const fields: [string, React.ReactNode][] = [
    ['SKU', <code key="sku">{product.sku}</code>],
    ['Category', product.categoryName],
    ['Price', formatCurrency(product.price)],
    ['Status', <StatusBadge key="status" status={product.status} />],
    [
      'Quantity on hand',
      <span key="qty" className="flex items-center gap-2">
        {formatNumber(product.quantity)} <StockBadge product={product} />
      </span>,
    ],
    ['Reorder level', formatNumber(product.reorderLevel)],
    ['Inventory value', formatCurrency(product.price * product.quantity)],
    ['Last updated', formatDate(product.updatedAt, true)],
  ];

  return (
    <>
      <PageHeader
        breadcrumb={backLink}
        title={product.name}
        actions={
          <>
            {canDelete && (
              <Button variant="secondary" onClick={() => setConfirmOpen(true)}>
                Delete
              </Button>
            )}
            {canWrite && (
              <Link to={`/products/${product.id}/edit`} className={buttonClasses('primary')}>
                Edit
              </Link>
            )}
          </>
        }
      />
      <Card className="p-6">
        <dl className="grid gap-x-6 gap-y-5 sm:grid-cols-2 lg:grid-cols-4">
          {fields.map(([label, value]) => (
            <div key={label}>
              <dt className="text-xs font-medium tracking-wide text-slate-500 uppercase">
                {label}
              </dt>
              <dd className="mt-1 text-sm text-slate-900">{value}</dd>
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
        loading={deleteMutation.isPending}
        onConfirm={handleDelete}
        onCancel={() => setConfirmOpen(false)}
      />
    </>
  );
}
