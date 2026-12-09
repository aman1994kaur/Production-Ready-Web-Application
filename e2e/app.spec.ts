/**
 * BROWSER END-TO-END TESTS
 * These run the production build in real Chromium (desktop and mobile sizes) and act like a user.
 * Each test gets a fresh browser, so the mock database starts from the seed data every time.
 */
import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { signIn } from './helpers';

test('redirects to login and back after signing in', async ({ page }) => {
  await page.goto('/products');
  await expect(page).toHaveURL(/\/login$/);
  await page.getByLabel('Email').fill('viewer@stockpilot.dev');
  await page.getByLabel('Password').fill('Password123!');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.getByRole('heading', { name: 'Products' })).toBeVisible();
  // Viewers are read-only.
  await expect(page.getByRole('link', { name: /new product/i })).toHaveCount(0);
});

test('stays signed in after a page reload', async ({ page }) => {
  await signIn(page);
  await page.reload();
  await expect(page.getByRole('heading', { name: /welcome back/i })).toBeVisible();
});

test('searches products and keeps the search in the URL', async ({ page }) => {
  await signIn(page);
  await page.goto('/products');
  await page.getByRole('searchbox', { name: 'Search' }).fill('desk');
  await expect(page).toHaveURL(/search=desk/);
  await expect(page.getByRole('link', { name: 'Standing Desk' })).toBeVisible();
  await expect(page.getByText('Showing 1–3 of 3')).toBeVisible();
});

test('creates, edits and deletes a product', async ({ page }) => {
  await signIn(page);
  await page.goto('/products/new');

  await page.getByLabel('Name').fill('E2E Test Lamp');
  await page.getByLabel('SKU').fill('E2E-0001');
  await page.getByLabel('Category').selectOption({ label: 'Furniture' });
  await page.getByLabel('Price (USD)').fill('42');
  await page.getByRole('button', { name: 'Create product' }).click();
  await expect(page.getByRole('heading', { name: 'E2E Test Lamp' })).toBeVisible();

  await page.getByRole('link', { name: 'Edit' }).click();
  await page.getByLabel('Name').fill('E2E Test Lamp v2');
  await page.getByRole('button', { name: 'Save changes' }).click();
  await expect(page.getByRole('heading', { name: 'E2E Test Lamp v2' })).toBeVisible();

  await page.getByRole('button', { name: 'Delete' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Delete product' }).click();
  await expect(page).toHaveURL(/\/products$/);
  await expect(page.getByText('Product deleted.')).toBeVisible();
});

test('main screens have no serious accessibility issues (incl. colour contrast)', async ({
  page,
}) => {
  await signIn(page);
  for (const path of ['/', '/products', '/products/prd_0001', '/products/new']) {
    await page.goto(path);
    await page.waitForLoadState('networkidle');
    const results = await new AxeBuilder({ page }).analyze();
    const serious = results.violations.filter(
      (v) => v.impact === 'serious' || v.impact === 'critical',
    );
    expect(serious.map((v) => `${path} → ${v.id}: ${v.help}`)).toEqual([]);
  }
});
