/**
 * PRODUCT FORM RULES
 * ------------------
 * `productFormSchema` lists the validation rules for the create/edit form. Each rule has
 * the message shown under the field when it fails. react-hook-form runs these rules for us.
 */
import { z } from 'zod';
import { PRODUCT_STATUSES, type Product, type ProductInput } from './types';

export const productFormSchema = z
  .object({
    sku: z
      .string()
      .trim()
      .min(1, 'SKU is required')
      .regex(/^[A-Z0-9-]{3,20}$/, 'Use 3–20 uppercase letters, digits or dashes'),
    name: z
      .string()
      .trim()
      .min(2, 'Name must be at least 2 characters')
      .max(120, 'Name is too long'),
    description: z.string().trim().max(1000, 'Description is too long'),
    categoryId: z.string().min(1, 'Choose a category'),
    // An empty number box gives NaN ("not a number"); `error` sets the message for that case.
    price: z.number({ error: 'Price is required' }).min(0, 'Price cannot be negative'),
    quantity: z
      .number({ error: 'Quantity is required' })
      .int('Must be a whole number')
      .min(0, 'Cannot be negative'),
    reorderLevel: z
      .number({ error: 'Reorder level is required' })
      .int('Must be a whole number')
      .min(0, 'Cannot be negative'),
    status: z.enum(PRODUCT_STATUSES),
  })
  // A rule that looks at two fields together: active products must have a price.
  .refine((values) => values.status !== 'active' || values.price > 0, {
    path: ['price'], // show the message under the price field
    message: 'Active products need a price above zero',
  });

export type ProductFormValues = z.infer<typeof productFormSchema>;

/** Starting values for the "New product" form. */
export const emptyProductForm: ProductFormValues = {
  sku: '',
  name: '',
  description: '',
  categoryId: '',
  price: 0,
  quantity: 0,
  reorderLevel: 5,
  status: 'draft',
};

/** Existing product → form values (for the edit page). */
export function productToFormValues(product: Product): ProductFormValues {
  return {
    sku: product.sku,
    name: product.name,
    description: product.description,
    categoryId: product.categoryId,
    price: product.price,
    quantity: product.quantity,
    reorderLevel: product.reorderLevel,
    status: product.status,
  };
}

/** Form values → request body for the API. Prices are rounded to whole cents. */
export function formValuesToInput(values: ProductFormValues): ProductInput {
  return { ...values, price: Math.round(values.price * 100) / 100 };
}
