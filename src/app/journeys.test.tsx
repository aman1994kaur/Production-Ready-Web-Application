import { screen, waitFor, within } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { restoreSession } from '@/features/auth';
import { apiUrl, tokenStorage } from '@/lib/api';
import { server } from '@/mocks/server';
import { renderApp, signInAs } from '@/test/utils';

/**
 * USER JOURNEY TESTS: the whole app, step by step, like a real user:
 * sign in, create a product, delete one, get blocked without permission, and so on.
 */
describe('user journeys', () => {
  it('redirects anonymous users to login, then back to where they were going', async () => {
    await restoreSession(); // no stored token → anonymous
    const { user, router } = renderApp('/products?status=active');

    expect(await screen.findByRole('heading', { name: /sign in/i })).toBeInTheDocument();

    await user.type(screen.getByLabelText(/email/i), 'manager@stockpilot.dev');
    await user.type(screen.getByLabelText(/password/i), 'Password123!');
    await user.click(screen.getByRole('button', { name: 'Sign in' }));

    expect(await screen.findByRole('heading', { name: 'Products' })).toBeInTheDocument();
    expect(router.state.location.pathname + router.state.location.search).toBe(
      '/products?status=active',
    );
  });

  it('shows an error for wrong credentials', async () => {
    await restoreSession();
    const { user } = renderApp('/login');

    await user.type(await screen.findByLabelText(/email/i), 'admin@stockpilot.dev');
    await user.type(screen.getByLabelText(/password/i), 'wrong');
    await user.click(screen.getByRole('button', { name: 'Sign in' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Incorrect email or password.');
  });

  it('creates a product and sees it on its detail page and in the list', async () => {
    await signInAs('admin');
    const { user } = renderApp('/products/new');

    await user.type(await screen.findByRole('textbox', { name: /name/i }), 'Bamboo Desk Tray');
    await user.type(screen.getByRole('textbox', { name: /sku/i }), 'OFF-7777');
    await screen.findByRole('option', { name: 'Office Supplies' });
    await user.selectOptions(
      screen.getByRole('combobox', { name: /category/i }),
      'Office Supplies',
    );
    await user.selectOptions(screen.getByRole('combobox', { name: /status/i }), 'Active');
    await user.clear(screen.getByRole('spinbutton', { name: /price/i }));
    await user.type(screen.getByRole('spinbutton', { name: /price/i }), '24.5');
    await user.click(screen.getByRole('button', { name: 'Create product' }));

    expect(await screen.findByRole('heading', { name: 'Bamboo Desk Tray' })).toBeInTheDocument();
    expect(screen.getByText('“Bamboo Desk Tray” was created.')).toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: '← Products' }));
    const table = await screen.findByRole('table');
    expect(
      await within(table).findByRole('link', { name: 'Bamboo Desk Tray' }),
    ).toBeInTheDocument();
  });

  it('edits a product and sees the change', async () => {
    await signInAs('manager');
    const { user, router } = renderApp('/products/prd_0001/edit');

    const name = await screen.findByRole('textbox', { name: /name/i });
    await waitFor(() => expect(name).not.toHaveValue(''));
    await user.clear(name);
    await user.type(name, 'USB-C Hub Pro');
    await user.clear(screen.getByRole('spinbutton', { name: /quantity/i }));
    await user.type(screen.getByRole('spinbutton', { name: /quantity/i }), '0');
    await user.click(screen.getByRole('button', { name: 'Save changes' }));

    expect(await screen.findByRole('heading', { name: 'USB-C Hub Pro' })).toBeInTheDocument();
    expect(router.state.location.pathname).toBe('/products/prd_0001');
    expect(screen.getByText('Changes saved.')).toBeInTheDocument();
    expect(screen.getByText('Out of stock')).toBeInTheDocument();
  });

  it('deletes a product after confirmation', async () => {
    await signInAs('admin');
    const { user, router } = renderApp('/products/prd_0001');

    await user.click(await screen.findByRole('button', { name: 'Delete' }));
    const dialog = screen.getByRole('dialog', { name: 'Delete product?' });
    await user.click(within(dialog).getByRole('button', { name: 'Delete product' }));

    await waitFor(() => expect(router.state.location.pathname).toBe('/products'));
    expect(await screen.findByText('Product deleted.')).toBeInTheDocument();
  });

  it('blocks read-only users from the create page', async () => {
    await signInAs('viewer');
    renderApp('/products/new');
    expect(await screen.findByText("You don't have access to this page")).toBeInTheDocument();
  });

  it('shows a not-found state for unknown products', async () => {
    await signInAs('admin');
    renderApp('/products/does-not-exist');
    expect(await screen.findByText('Product not found')).toBeInTheDocument();
  });

  it('silently refreshes an expired access token and continues', async () => {
    await signInAs('admin');
    // Simulate the access token expiring server-side while the refresh token is still valid.
    tokenStorage.setTokens({
      accessToken: 'mock.u_1.1',
      refreshToken: tokenStorage.getRefreshToken()!,
    });
    renderApp('/');
    expect(await screen.findByRole('heading', { name: /welcome back, ada/i })).toBeInTheDocument();
    expect(await screen.findByText('Value by category')).toBeInTheDocument();
  });

  it('sends the user to login with a message when the session cannot be recovered', async () => {
    await signInAs('admin');
    server.use(
      http.post(apiUrl('/auth/refresh'), () =>
        HttpResponse.json({ error: { code: 'X', message: 'no' } }, { status: 401 }),
      ),
    );
    tokenStorage.setTokens({ accessToken: 'mock.u_1.1', refreshToken: 'revoked' });
    renderApp('/');
    expect(
      await screen.findByText('Your session expired. Please sign in again.'),
    ).toBeInTheDocument();
  });

  it('signs out and clears the session', async () => {
    await signInAs('admin');
    const { user } = renderApp('/');
    await user.click(await screen.findByRole('button', { name: 'Sign out' }));
    expect(await screen.findByRole('heading', { name: /sign in/i })).toBeInTheDocument();
    expect(tokenStorage.getRefreshToken()).toBeNull();
  });
});
