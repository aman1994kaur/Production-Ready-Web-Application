import { useCallback, useState } from 'react';
import { Link } from 'react-router';
import { PageHeader } from '@/components/layout/PageHeader';
import {
  buttonClasses,
  Card,
  EmptyState,
  ErrorState,
  Pagination,
  type SortState,
} from '@/components/ui';
import { usePermission } from '@/features/auth';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { ProductFilters } from '../components/ProductFilters';
import { ProductTable } from '../components/ProductTable';
import { PAGE_SIZES, useProductListParams } from '../hooks/useProductListParams';
import { useProducts } from '../hooks/useProductQueries';
import type { ProductSortField } from '../model/types';

export function ProductsPage() {
  useDocumentTitle('Products');
  const canWrite = usePermission('products:write');
  const { params, update, reset, hasActiveFilters } = useProductListParams();
  // Bumped on reset so the filter bar remounts and its local search text clears too.
  const [filtersKey, setFiltersKey] = useState(0);
  const resetFilters = useCallback(() => {
    reset();
    setFiltersKey((k) => k + 1);
  }, [reset]);
  const { data, error, isPending, isFetching, isPlaceholderData, refetch } = useProducts(params);

  const handleSort = useCallback(
    (sort: SortState) => update({ sortBy: sort.field as ProductSortField, sortOrder: sort.order }),
    [update],
  );

  const newProductLink = canWrite ? (
    <Link to="/products/new" className={buttonClasses('primary')}>
      + New product
    </Link>
  ) : null;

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
            isFetching={isFetching && isPlaceholderData}
            sort={{ field: params.sortBy, order: params.sortOrder }}
            onSortChange={handleSort}
            empty={
              hasActiveFilters ? (
                <EmptyState
                  title="No matching products"
                  description="Try a different search term or clear the filters."
                  action={
                    <button
                      type="button"
                      className={buttonClasses('secondary', 'sm')}
                      onClick={resetFilters}
                    >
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
              )
            }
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
