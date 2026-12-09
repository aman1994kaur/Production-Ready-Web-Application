/**
 * EDIT PRODUCT PAGE (/products/:id/edit)
 * Loads the product, fills the ProductForm with its values, and saves changes.
 */
import { Link, useNavigate, useParams } from 'react-router';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card, ErrorState, FullPageSpinner } from '@/components/ui';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { ProductForm } from '../components/ProductForm';
import { useProduct, useUpdateProduct } from '../hooks/useProductQueries';
import { formValuesToInput, productToFormValues } from '../model/productForm';

export function ProductEditPage() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const { data: product, error, isPending, refetch } = useProduct(id);
  const updateProduct = useUpdateProduct(id);
  useDocumentTitle(product ? `Edit ${product.name}` : 'Edit product');

  if (isPending) return <FullPageSpinner label="Loading product" />;
  if (error)
    return (
      <ErrorState error={error} title="Couldn't load product" onRetry={() => void refetch()} />
    );

  return (
    <>
      <PageHeader
        breadcrumb={
          <Link to={`/products/${id}`} className="hover:underline">
            ← {product.name}
          </Link>
        }
        title="Edit product"
      />
      <Card className="p-6">
        <ProductForm
          defaultValues={productToFormValues(product)}
          submitLabel="Save changes"
          onCancel={() => navigate(`/products/${id}`)}
          onSubmit={async (values) => {
            await updateProduct.mutateAsync(formValuesToInput(values));
            navigate(`/products/${id}`);
          }}
        />
      </Card>
    </>
  );
}
