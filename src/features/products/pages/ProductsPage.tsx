/**
 * PRODUCTS LIST PAGE (/products)
 * ------------------------------
 * Puts the pieces together:
 *   1. read list settings from the URL     (useProductListParams)
 *   2. load that page of products          (useProducts)
 *   3. show filters, the table and paging  (ProductFilters, ProductTable, Pagination)
 *
 * It handles every state: loading (skeleton rows), error (retry button),
 * empty (different text if filters are active), and data.
 */
import { useState } from 'react';
import { Link } from 'react-router';
import { PageHeader } from '@/components/layout/PageHeader';
import { buttonClasses, Card, EmptyState, ErrorState, Pagination } from '@/components/ui';
import { usePermission } from '@/features/auth';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { ProductFilters } from '../components/ProductFilters';
import { ProductTable } from '../components/ProductTable';
import { PAGE_SIZES, useProductListParams } from '../hooks/useProductListParams';
import { useProducts } from '../hooks/useProductQueries';
import type { ProductSortField } from '../model/types';

export function ProductsPage() {
  useDocumentTitle('Products');
  const canCreate = usePermission('products:write');
  const { params, update, reset, hasActiveFilters } = useProductListParams();
  const { data, error, isPending, isFetching, isPlaceholderData, refetch } = useProducts(params);

  // Changing a component's `key` makes React throw it away and create a fresh one.
  // We use that to clear the search box when filters are reset from outside the filter bar.
  const [filtersKey, setFiltersKey] = useState(0);
  const resetFilters = () => {
    reset();
    setFiltersKey((key) => key + 1);
  };

  const newProductLink = canCreate ? (
    <Link to="/products/new" className={buttonClasses('primary')}>
      + New product
    </Link>
  ) : null;

  const emptyView = hasActiveFilters ? (
    <EmptyState
      title="No matching products"
      description="Try a different search term or clear the filters."
      action={
        <button type="button" className={buttonClasses('secondary', 'sm')} onClick={resetFilters}>
          Clear filters
        </button>
      }
    />
  ) : (
    <EmptyState
      title="No products yet"
      description="Products you add will appear here."
      action={newProductLink}
    />
  );

  return (
    <>
      <PageHeader
        title="Products"
        description="Browse, filter and manage your inventory."
        actions={newProductLink}
      />

      <Card className="mb-4 p-4">
        <ProductFilters
          key={filtersKey}
          params={params}
          onChange={update}
          onReset={resetFilters}
          hasActiveFilters={hasActiveFilters}
        />
      </Card>

      <Card className="overflow-hidden">
        {error && !data ? (
          <ErrorState error={error} title="Couldn't load products" onRetry={() => void refetch()} />
        ) : (
          <ProductTable
            products={data?.items}
            isLoading={isPending}
            // true while a new page loads behind the old one
            isFetching={isFetching && isPlaceholderData}
            sort={{ field: params.sortBy, order: params.sortOrder }}
            onSortChange={(sort) =>
              update({ sortBy: sort.field as ProductSortField, sortOrder: sort.order })
            }
            empty={emptyView}
          />
        )}

        {data && data.meta.totalItems > 0 && (
          <div className="border-t border-slate-200 px-4 py-3">
            <Pagination
              meta={data.meta}
              pageSizeOptions={PAGE_SIZES}
              onPageChange={(page) => update({ page })}
              onPageSizeChange={(pageSize) => update({ pageSize })}
            />
          </div>
        )}
      </Card>
    </>
  );
}
