import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Button, FormField, Input, Select, Textarea } from '@/components/ui';
import { getErrorMessage } from '@/lib/api';
import { applyServerErrors } from '@/lib/forms/applyServerErrors';
import { useCategories } from '../hooks/useProductQueries';
import { emptyProductForm, productFormSchema, type ProductFormValues } from '../model/productForm';
import { STATUS_META } from '../model/stock';
import { PRODUCT_STATUSES } from '../model/types';

const FIELDS = Object.keys(emptyProductForm) as (keyof ProductFormValues)[];

interface ProductFormProps {
  defaultValues?: ProductFormValues;
  submitLabel: string;
  onSubmit: (values: ProductFormValues) => Promise<unknown>;
  onCancel: () => void;
}

export function ProductForm({
  defaultValues = emptyProductForm,
  submitLabel,
  onSubmit,
  onCancel,
}: ProductFormProps) {
  const { data: categories, isLoading: categoriesLoading } = useCategories();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<ProductFormValues>({
    resolver: zodResolver(productFormSchema),
    defaultValues,
    mode: 'onTouched',
  });

  const submit = handleSubmit(async (values) => {
    try {
      await onSubmit(values);
    } catch (error) {
      if (!applyServerErrors(error, setError, FIELDS)) {
        setError('root', { message: getErrorMessage(error) });
      }
    }
  });

  return (
    <form onSubmit={submit} noValidate className="space-y-6">
      {errors.root && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          {errors.root.message}
        </div>
      )}

      <div className="grid gap-5 md:grid-cols-2">
        <FormField label="Name" required error={errors.name?.message}>
          {(a) => <Input {...a} autoComplete="off" {...register('name')} />}
        </FormField>
        <FormField
          label="SKU"
          required
          error={errors.sku?.message}
          hint="Uppercase letters, digits and dashes"
        >
          {(a) => (
            <Input
              {...a}
              autoComplete="off"
              className="uppercase"
              {...register('sku', { setValueAs: (v: string) => v.toUpperCase() })}
            />
          )}
        </FormField>
        <FormField label="Category" required error={errors.categoryId?.message}>
          {(a) => (
            <Select {...a} disabled={categoriesLoading} {...register('categoryId')}>
              <option value="">{categoriesLoading ? 'Loading…' : 'Select a category'}</option>
              {categories?.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </Select>
          )}
        </FormField>
        <FormField label="Status" required error={errors.status?.message}>
          {(a) => (
            <Select {...a} {...register('status')}>
              {PRODUCT_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {STATUS_META[s].label}
                </option>
              ))}
            </Select>
          )}
        </FormField>
        <FormField label="Price (USD)" required error={errors.price?.message}>
          {(a) => (
            <Input
              {...a}
              type="number"
              inputMode="decimal"
              step="0.01"
              min="0"
              {...register('price', { valueAsNumber: true })}
            />
          )}
        </FormField>
        <div className="grid grid-cols-2 gap-4">
          <FormField label="Quantity" required error={errors.quantity?.message}>
            {(a) => (
              <Input
                {...a}
                type="number"
                inputMode="numeric"
                step="1"
                min="0"
                {...register('quantity', { valueAsNumber: true })}
              />
            )}
          </FormField>
          <FormField label="Reorder level" required error={errors.reorderLevel?.message}>
            {(a) => (
              <Input
                {...a}
                type="number"
                inputMode="numeric"
                step="1"
                min="0"
                {...register('reorderLevel', { valueAsNumber: true })}
              />
            )}
          </FormField>
        </div>
        <FormField
          label="Description"
          error={errors.description?.message}
          className="md:col-span-2"
        >
          {(a) => <Textarea {...a} rows={4} {...register('description')} />}
        </FormField>
      </div>

      <div className="flex flex-col-reverse gap-3 border-t border-slate-200 pt-5 sm:flex-row sm:justify-end">
        <Button variant="secondary" onClick={onCancel} disabled={isSubmitting}>
          Cancel
        </Button>
        <Button
          type="submit"
          loading={isSubmitting}
          disabled={!isDirty && defaultValues !== emptyProductForm}
        >
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}
