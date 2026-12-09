import { describe, expect, it } from 'vitest';
import { formatCurrency, formatDate } from './format';
import { readEnum, readInt } from './searchParams';

describe('searchParams helpers', () => {
  const params = new URLSearchParams('page=3&size=-4&bad=abc&sort=price&evil=__proto__');

  it('reads and clamps integers', () => {
    expect(readInt(params, 'page', 1)).toBe(3);
    expect(readInt(params, 'size', 10)).toBe(1);
    expect(readInt(params, 'bad', 7)).toBe(7);
    expect(readInt(params, 'page', 1, { max: 2 })).toBe(2);
  });

  it('only accepts allowed enum values', () => {
    expect(readEnum(params, 'sort', ['name', 'price'] as const, 'name')).toBe('price');
    expect(readEnum(params, 'evil', ['name', 'price'] as const, 'name')).toBe('name');
    expect(readEnum(params, 'missing', ['a'] as const)).toBeUndefined();
  });
});

describe('format', () => {
  it('formats currency and tolerates invalid dates', () => {
    expect(formatCurrency(1234.5)).toBe('$1,234.50');
    expect(formatDate('not-a-date')).toBe('—');
  });
});
