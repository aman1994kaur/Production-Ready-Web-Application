/** Component tests for the product form: validation messages, submitted values, server errors. */
import { screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ApiError } from '@/lib/api';
import { renderWithProviders, signInAs } from '@/test/utils';
import { ProductForm } from './ProductForm';

describe('ProductForm', () => {
  beforeEach(async () => {
    await signInAs('admin');
  });

  it('blocks submission and announces field errors', async () => {
    const onSubmit = vi.fn();
    const { user } = renderWithProviders(
      <ProductForm submitLabel="Create" onSubmit={onSubmit} onCancel={vi.fn()} />,
    );

    await user.click(screen.getByRole('button', { name: 'Create' }));

    const name = screen.getByRole('textbox', { name: /name/i });
    expect(name).toHaveAttribute('aria-invalid', 'true');
    expect(name).toHaveAccessibleDescription('Name must be at least 2 characters');
    expect(screen.getByText('Choose a category')).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('submits normalised values', async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    const { user } = renderWithProviders(
      <ProductForm submitLabel="Create" onSubmit={onSubmit} onCancel={vi.fn()} />,
    );

    await user.type(screen.getByRole('textbox', { name: /name/i }), 'Lamp');
    await user.type(screen.getByRole('textbox', { name: /sku/i }), 'lmp-1');
    await screen.findByRole('option', { name: 'Furniture' });
    await user.selectOptions(screen.getByRole('combobox', { name: /category/i }), 'Furniture');
    await user.clear(screen.getByRole('spinbutton', { name: /price/i }));
    await user.type(screen.getByRole('spinbutton', { name: /price/i }), '19.99');
    await user.click(screen.getByRole('button', { name: 'Create' }));

    await waitFor(() => expect(onSubmit).toHaveBeenCalledOnce());
    expect(onSubmit.mock.calls[0]![0]).toMatchObject({
      name: 'Lamp',
      sku: 'LMP-1',
      categoryId: 'cat_furniture',
      price: 19.99,
    });
  });

  it('maps server validation errors onto fields', async () => {
    const onSubmit = vi
      .fn()
      .mockRejectedValue(
        new ApiError(422, 'VALIDATION_ERROR', 'Invalid', { sku: ['This SKU is already in use'] }),
      );
    const { user } = renderWithProviders(
      <ProductForm
        submitLabel="Save"
        defaultValues={{
          sku: 'ABC-1',
          name: 'Lamp',
          description: '',
          categoryId: 'cat_furniture',
          price: 5,
          quantity: 1,
          reorderLevel: 1,
          status: 'draft',
        }}
        onSubmit={onSubmit}
        onCancel={vi.fn()}
      />,
    );
    await user.type(screen.getByRole('textbox', { name: /name/i }), '!');
    await user.click(screen.getByRole('button', { name: 'Save' }));

    expect(await screen.findByText('This SKU is already in use')).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: /sku/i })).toHaveFocus();
  });
});
