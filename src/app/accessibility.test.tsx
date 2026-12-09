/**
 * ACCESSIBILITY TESTS: render each main screen with real (mock) data and scan it with axe.
 * If someone adds an input without a label or an icon button without a name, this fails.
 */
import { screen } from '@testing-library/react';
import { describe, it } from 'vitest';
import { restoreSession } from '@/features/auth';
import { expectNoAccessibilityViolations } from '@/test/axe';
import { renderApp, signInAs } from '@/test/utils';

describe('accessibility (axe)', () => {
  it('login page', async () => {
    await restoreSession();
    const { container } = renderApp('/login');
    await screen.findByRole('button', { name: 'Sign in' });
    await expectNoAccessibilityViolations(container);
  });

  it('dashboard', async () => {
    await signInAs('admin');
    const { container } = renderApp('/');
    await screen.findByText('Value by category');
    await screen.findByText('Needs restocking');
    await expectNoAccessibilityViolations(container);
  });

  it('products list', async () => {
    await signInAs('admin');
    const { container } = renderApp('/products');
    await screen.findByText(/Page 1 of/);
    await expectNoAccessibilityViolations(container);
  });

  it('product form with validation errors', async () => {
    await signInAs('admin');
    const { container, user } = renderApp('/products/new');
    await user.click(await screen.findByRole('button', { name: 'Create product' }));
    await screen.findByText('Choose a category');
    await expectNoAccessibilityViolations(container);
  });

  it('product detail with delete dialog open', async () => {
    await signInAs('admin');
    const { container, user } = renderApp('/products/prd_0001');
    await user.click(await screen.findByRole('button', { name: 'Delete' }));
    await screen.findByRole('dialog');
    await expectNoAccessibilityViolations(container);
  });
});
