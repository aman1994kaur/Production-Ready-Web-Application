/** Shared steps for browser tests. */
import { expect, type Page } from '@playwright/test';

/** Sign in through the real login form with a mock account. */
export async function signIn(page: Page, email = 'admin@stockpilot.dev') {
  await page.goto('/login');
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password').fill('Password123!');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.getByRole('button', { name: 'Sign out' })).toBeVisible();
}
