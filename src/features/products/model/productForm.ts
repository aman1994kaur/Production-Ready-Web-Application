import { z } from 'zod';
import { PRODUCT_STATUSES, type Product, type ProductInput } from './types';

const num = (label: string) => z.number({ error: `${label} is required` });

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
    price: num('Price').min(0, 'Price cannot be negative').max(1_000_000, 'Price is too high'),
    quantity: num('Quantity')
      .int('Quantity must be a whole number')
      .min(0, 'Quantity cannot be negative'),
    reorderLevel: num('Reorder level').int('Must be a whole number').min(0, 'Cannot be negative'),
    status: z.enum(PRODUCT_STATUSES),
  })
  .refine((v) => v.status !== 'active' || v.price > 0, {
    path: ['price'],
    message: 'Active products need a price above zero',
  });

export type ProductFormValues = z.infer<typeof productFormSchema>;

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

export function productToFormValues(product: Product): ProductFormValues {
  const { sku, name, description, categoryId, price, quantity, reorderLevel, status } = product;
  return { sku, name, description, categoryId, price, quantity, reorderLevel, status };
}

/** Form values → API request body. Kept explicit so form and contract can evolve separately. */
export function formValuesToInput(values: ProductFormValues): ProductInput {
  return { ...values, price: Math.round(values.price * 100) / 100 };
}
