/**
 * Component tests for the products list page, using the mock API.
 * We find elements the way a user would (by role and visible text), not by CSS classes,
 * which also checks that the page is accessible.
 */
import { screen, waitFor, within } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { beforeEach, describe, expect, it } from 'vitest';
import { apiUrl } from '@/lib/api';
import { server } from '@/mocks/server';
import { renderWithProviders, signInAs } from '@/test/utils';
import { ProductsPage } from './ProductsPage';

const renderPage = (route = '/products') =>
  renderWithProviders(<ProductsPage />, { route, path: '/products' });

const bodyRows = () => within(screen.getByRole('table')).getAllByRole('row').slice(1);

describe('ProductsPage', () => {
  beforeEach(async () => {
    await signInAs('admin');
  });

  it('shows skeletons, then a page of products with pagination', async () => {
    renderPage();
    expect(screen.getByRole('table')).toHaveAttribute('aria-busy', 'true');
    await screen.findByText(/Page 1 of/);
    expect(screen.getByRole('table')).not.toHaveAttribute('aria-busy');
    expect(bodyRows()).toHaveLength(10);
    expect(screen.getByText(/Page 1 of/)).toBeInTheDocument();
  });

  it('filters by search text after debouncing and writes it to the URL', async () => {
    const { user, router } = renderPage();
    await screen.findByText(/Page 1 of/);

    await user.type(screen.getByRole('searchbox', { name: 'Search' }), 'desk');

    await waitFor(() => expect(router.state.location.search).toBe('?search=desk'));
    await waitFor(() => expect(bodyRows()).toHaveLength(3));
    expect(screen.getByRole('link', { name: 'Standing Desk' })).toBeInTheDocument();
  });

  it('sorts when a column header is clicked and exposes aria-sort', async () => {
    const { user, router } = renderPage();
    await screen.findByText(/Page 1 of/);

    await user.click(screen.getByRole('button', { name: /price/i }));

    expect(router.state.location.search).toBe('?sortBy=price&sortOrder=asc');
    await waitFor(() =>
      expect(screen.getByRole('columnheader', { name: /price/i })).toHaveAttribute(
        'aria-sort',
        'ascending',
      ),
    );
  });

  it('shows an empty state with a way to clear filters', async () => {
    const { user } = renderPage('/products?search=zzzz-nothing');
    expect(await screen.findByText('No matching products')).toBeInTheDocument();

    await user.click(screen.getAllByRole('button', { name: 'Clear filters' })[0]!);
    await waitFor(() => expect(bodyRows()).toHaveLength(10));
  });

  it('shows an error state and recovers on retry', async () => {
    let fail = true;
    server.use(
      http.get(apiUrl('/products'), () =>
        fail
          ? HttpResponse.json(
              { error: { code: 'SERVER_ERROR', message: 'Database unavailable' } },
              { status: 500 },
            )
          : undefined,
      ),
    );
    const { user } = renderPage();

    expect(await screen.findByRole('alert')).toHaveTextContent('Database unavailable');
    fail = false;
    await user.click(screen.getByRole('button', { name: 'Try again' }));
    await waitFor(() => expect(bodyRows()).toHaveLength(10));
  });

  it('hides the create action from read-only users', async () => {
    await signInAs('viewer');
    renderPage();
    await screen.findByText(/Page 1 of/);
    expect(screen.queryByRole('link', { name: /new product/i })).not.toBeInTheDocument();
  });
});
