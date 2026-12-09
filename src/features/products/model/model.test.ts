/** Unit tests for product rules: stock levels and form validation. */
import { describe, expect, it } from 'vitest';
import { emptyProductForm, formValuesToInput, productFormSchema } from './productForm';
import { getStockLevel } from './stock';

describe('getStockLevel', () => {
  it.each([
    [0, 5, 'out_of_stock'],
    [5, 5, 'low_stock'],
    [6, 5, 'in_stock'],
  ] as const)('quantity %i with reorder level %i is %s', (quantity, reorderLevel, expected) => {
    expect(getStockLevel({ quantity, reorderLevel })).toBe(expected);
  });
});

describe('productFormSchema', () => {
  const valid = {
    ...emptyProductForm,
    name: 'Desk',
    sku: 'FUR-1',
    categoryId: 'cat_furniture',
    price: 10,
  };

  it('accepts a valid product', () => {
    expect(productFormSchema.safeParse(valid).success).toBe(true);
  });

  it('rejects malformed SKUs and NaN numbers', () => {
    const result = productFormSchema.safeParse({ ...valid, sku: 'bad sku', quantity: Number.NaN });
    expect(result.success).toBe(false);
    const fields = result.error?.issues.map((i) => i.path[0]);
    expect(fields).toEqual(expect.arrayContaining(['sku', 'quantity']));
  });

  it('requires a positive price for active products', () => {
    const result = productFormSchema.safeParse({ ...valid, status: 'active', price: 0 });
    expect(result.error?.issues[0]).toMatchObject({ path: ['price'] });
  });

  it('rounds price to cents when building the request body', () => {
    expect(formValuesToInput({ ...valid, price: 10.005 }).price).toBe(10.01);
  });
});
