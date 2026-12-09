/**
 * NEW PRODUCT PAGE (/products/new)
 * Shows an empty ProductForm. On success, opens the new product's detail page.
 */
import { Link, useNavigate } from 'react-router';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card } from '@/components/ui';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { ProductForm } from '../components/ProductForm';
import { useCreateProduct } from '../hooks/useProductQueries';
import { formValuesToInput } from '../model/productForm';

export function ProductCreatePage() {
  useDocumentTitle('New product');
  const navigate = useNavigate();
  const createProduct = useCreateProduct();

  return (
    <>
      <PageHeader
        breadcrumb={
          <Link to="/products" className="hover:underline">
            ← Products
          </Link>
        }
        title="New product"
      />
      <Card className="p-6">
        <ProductForm
          submitLabel="Create product"
          onCancel={() => navigate('/products')}
          onSubmit={async (values) => {
            // mutateAsync returns a promise, so errors reach the form's try/catch.
            const product = await createProduct.mutateAsync(formValuesToInput(values));
            navigate(`/products/${product.id}`, { replace: true });
          }}
        />
      </Card>
    </>
  );
}
