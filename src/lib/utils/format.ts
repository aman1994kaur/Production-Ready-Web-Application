/**
 * Helpers that turn raw numbers and dates into text for the screen.
 * `Intl` is built into every browser and handles commas, currency symbols and date names.
 * The formatters are created once (outside the functions) because creating them is slow-ish.
 */
const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
const number = new Intl.NumberFormat('en-US');
const date = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium' });
const dateTime = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeStyle: 'short' });

/** 1234.5 → "$1,234.50" */
export function formatCurrency(value: number): string {
  return currency.format(value);
}

/** 12345 → "12,345" */
export function formatNumber(value: number): string {
  return number.format(value);
}

/** "2026-11-01T09:00:00Z" → "Nov 1, 2026" (or with time). Shows "—" for invalid dates. */
export function formatDate(isoText: string, withTime = false): string {
  const value = new Date(isoText);
  if (Number.isNaN(value.getTime())) return '—';
  return withTime ? dateTime.format(value) : date.format(value);
}
