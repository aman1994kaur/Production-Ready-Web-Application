import { useState } from 'react';
import { Button, Input, Select } from '@/components/ui';
import { useDebouncedCallback } from '@/hooks/useDebouncedCallback';
import { useCategories } from '../hooks/useProductQueries';
import { STATUS_META } from '../model/stock';
import { PRODUCT_STATUSES, type ProductListParams, type ProductStatus } from '../model/types';

interface ProductFiltersProps {
  params: ProductListParams;
  onChange: (changes: Partial<ProductListParams>) => void;
  onReset: () => void;
  hasActiveFilters: boolean;
}

export function ProductFilters({
  params,
  onChange,
  onReset,
  hasActiveFilters,
}: ProductFiltersProps) {
  const [search, setSearch] = useState(params.search ?? '');
  const { data: categories, isLoading: categoriesLoading } = useCategories();
  const commitSearch = useDebouncedCallback(
    (value: string) => onChange({ search: value.trim() || undefined }),
    350,
  );

  const handleReset = () => {
    commitSearch.cancel();
    setSearch('');
    onReset();
  };

  return (
    <div role="search" className="flex flex-col gap-3 md:flex-row md:items-end">
      <div className="flex-1">
        <label htmlFor="product-search" className="mb-1.5 block text-sm font-medium text-slate-700">
          Search
        </label>
        <Input
          id="product-search"
          type="search"
          placeholder="Search by name or SKU"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            commitSearch.run(e.target.value);
          }}
        />
      </div>
      <div className="grid grid-cols-2 gap-3 md:flex">
        <div>
          <label
            htmlFor="product-category"
            className="mb-1.5 block text-sm font-medium text-slate-700"
          >
            Category
          </label>
          <Select
            id="product-category"
            className="md:w-44"
            value={params.categoryId ?? ''}
            disabled={categoriesLoading}
            onChange={(e) => onChange({ categoryId: e.target.value || undefined })}
          >
            <option value="">All categories</option>
            {categories?.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </Select>
        </div>
        <div>
          <label
            htmlFor="product-status"
            className="mb-1.5 block text-sm font-medium text-slate-700"
          >
            Status
          </label>
          <Select
            id="product-status"
            className="md:w-36"
            value={params.status ?? ''}
            onChange={(e) =>
              onChange({ status: (e.target.value || undefined) as ProductStatus | undefined })
            }
          >
            <option value="">All statuses</option>
            {PRODUCT_STATUSES.map((s) => (
              <option key={s} value={s}>
                {STATUS_META[s].label}
              </option>
            ))}
          </Select>
        </div>
      </div>
      {hasActiveFilters && (
        <Button variant="ghost" onClick={handleReset}>
          Clear filters
        </Button>
      )}
    </div>
  );
}
