/**
 * FILTER BAR: search box + category and status dropdowns + "Clear filters".
 * ------------------------------------------------------------------------
 * The dropdowns update the URL immediately. The search box keeps its own text in local
 * state (so typing feels instant) and only updates the URL 350ms after you stop typing
 * (debouncing, see useDebouncedCallback), so we don't send a request per key press.
 */
import { useState } from 'react';
import { Button, SelectField, TextField } from '@/components/ui';
import { useDebouncedCallback } from '@/hooks/useDebouncedCallback';
import { useCategories } from '../hooks/useProductQueries';
import { STATUS_LABELS } from '../model/stock';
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
  const [searchText, setSearchText] = useState(params.search ?? '');
  const { data: categories, isLoading: categoriesLoading } = useCategories();

  const sendSearch = useDebouncedCallback(
    (text: string) => onChange({ search: text.trim() || undefined }),
    350,
  );

  return (
    // role="search" marks this area as the page's search region for screen readers.
    <div role="search" className="flex flex-col gap-3 md:flex-row md:items-end">
      <TextField
        label="Search"
        type="search"
        placeholder="Search by name or SKU"
        wrapperClassName="flex-1"
        value={searchText}
        onChange={(event) => {
          setSearchText(event.target.value); // update the box right away
          sendSearch.run(event.target.value); // update the URL (and results) a moment later
        }}
      />

      <div className="grid grid-cols-2 gap-3 md:flex">
        <SelectField
          label="Category"
          className="md:w-44"
          value={params.categoryId ?? ''}
          disabled={categoriesLoading}
          onChange={(event) => onChange({ categoryId: event.target.value || undefined })}
        >
          <option value="">All categories</option>
          {categories?.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </SelectField>

        <SelectField
          label="Status"
          className="md:w-36"
          value={params.status ?? ''}
          onChange={(event) =>
            onChange({ status: (event.target.value || undefined) as ProductStatus | undefined })
          }
        >
          <option value="">All statuses</option>
          {PRODUCT_STATUSES.map((status) => (
            <option key={status} value={status}>
              {STATUS_LABELS[status].label}
            </option>
          ))}
        </SelectField>
      </div>

      {hasActiveFilters && (
        <Button
          variant="ghost"
          onClick={() => {
            sendSearch.cancel(); // drop a search that was about to be sent
            setSearchText('');
            onReset();
          }}
        >
          Clear filters
        </Button>
      )}
    </div>
  );
}
