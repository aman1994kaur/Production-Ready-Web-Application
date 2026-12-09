/**
 * PRODUCT FORM: used by both the "New product" and "Edit product" pages.
 * ---------------------------------------------------------------------
 * The page passes in what's different (starting values, button text, what to do on submit),
 * and the form handles fields, validation and error messages.
 *
 * Errors are shown in two ways:
 *   1. Client-side: Zod rules (productFormSchema) run before anything is sent.
 *   2. Server-side: if the API rejects the data (e.g. duplicate SKU), applyServerErrors puts
 *      the message under the right field; any other failure is shown in a red banner.
 */
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Button, SelectField, TextAreaField, TextField } from '@/components/ui';
import { getErrorMessage } from '@/lib/api';
import { applyServerErrors } from '@/lib/forms/applyServerErrors';
import { useCategories } from '../hooks/useProductQueries';
import { emptyProductForm, productFormSchema, type ProductFormValues } from '../model/productForm';
import { STATUS_LABELS } from '../model/stock';
import { PRODUCT_STATUSES } from '../model/types';

// The names of all form fields, used to match server error details to fields.
const FIELD_NAMES = Object.keys(emptyProductForm);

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
    formState: { errors, isSubmitting },
  } = useForm<ProductFormValues>({
    resolver: zodResolver(productFormSchema),
    defaultValues,
    mode: 'onTouched', // validate a field once the user has left it
  });

  // handleSubmit only calls our function if all client-side rules pass.
  const submit = handleSubmit(async (values) => {
    try {
      await onSubmit(values);
    } catch (error) {
      const placedOnFields = applyServerErrors(error, setError, FIELD_NAMES);
      if (!placedOnFields) setError('root', { message: getErrorMessage(error) });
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

      {/* Two columns on wider screens, one column on phones */}
      <div className="grid gap-5 md:grid-cols-2">
        <TextField
          label="Name"
          required
          autoComplete="off"
          error={errors.name?.message}
          {...register('name')}
        />

        <TextField
          label="SKU"
          required
          autoComplete="off"
          className="uppercase"
          hint="Uppercase letters, digits and dashes"
          error={errors.sku?.message}
          // setValueAs: change the value before it's stored, here to UPPERCASE.
          {...register('sku', { setValueAs: (value: string) => value.toUpperCase() })}
        />

        <SelectField
          label="Category"
          required
          disabled={categoriesLoading}
          error={errors.categoryId?.message}
          {...register('categoryId')}
        >
          <option value="">{categoriesLoading ? 'Loading…' : 'Select a category'}</option>
          {categories?.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </SelectField>

        <SelectField label="Status" required error={errors.status?.message} {...register('status')}>
          {PRODUCT_STATUSES.map((status) => (
            <option key={status} value={status}>
              {STATUS_LABELS[status].label}
            </option>
          ))}
        </SelectField>

        {/* valueAsNumber: store a number (19.99) instead of the text "19.99". */}
        <TextField
          label="Price (USD)"
          required
          type="number"
          inputMode="decimal"
          step="0.01"
          min="0"
          error={errors.price?.message}
          {...register('price', { valueAsNumber: true })}
        />

        <div className="grid grid-cols-2 gap-4">
          <TextField
            label="Quantity"
            required
            type="number"
            inputMode="numeric"
            min="0"
            error={errors.quantity?.message}
            {...register('quantity', { valueAsNumber: true })}
          />
          <TextField
            label="Reorder level"
            required
            type="number"
            inputMode="numeric"
            min="0"
            error={errors.reorderLevel?.message}
            {...register('reorderLevel', { valueAsNumber: true })}
          />
        </div>

        <TextAreaField
          label="Description"
          rows={4}
          wrapperClassName="md:col-span-2"
          error={errors.description?.message}
          {...register('description')}
        />
      </div>

      <div className="flex flex-col-reverse gap-3 border-t border-slate-200 pt-5 sm:flex-row sm:justify-end">
        <Button variant="secondary" onClick={onCancel} disabled={isSubmitting}>
          Cancel
        </Button>
        <Button type="submit" loading={isSubmitting}>
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}
