/**
 * Unit tests: small, fast checks for plain functions (no React, no network).
 * Run them with `npm test`. Each `it(...)` is one scenario; `expect(...)` states what must be true.
 */
import { describe, expect, it } from 'vitest';
import { formatCurrency, formatDate } from './format';
import { readInt, readOption } from './searchParams';

describe('searchParams helpers', () => {
  const params = new URLSearchParams('page=3&size=-4&bad=abc&status=active&evil=hacked');

  it('reads whole numbers and keeps them in range', () => {
    expect(readInt(params, 'page', 1)).toBe(3);
    expect(readInt(params, 'size', 10)).toBe(1); // negative → minimum 1
    expect(readInt(params, 'bad', 7)).toBe(7); // not a number → fallback
    expect(readInt(params, 'page', 1, 2)).toBe(2); // above max → max
  });

  it('only accepts allowed options', () => {
    expect(readOption(params, 'status', ['active', 'draft'])).toBe('active');
    expect(readOption(params, 'evil', ['active', 'draft'])).toBeUndefined();
  });
});

describe('format', () => {
  it('formats money and handles invalid dates', () => {
    expect(formatCurrency(1234.5)).toBe('$1,234.50');
    expect(formatDate('not-a-date')).toBe('—');
  });
});
