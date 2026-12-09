/** Checks the role → permission table. */
import { describe, expect, it } from 'vitest';
import { hasPermission } from './permissions';

describe('hasPermission', () => {
  it('gives each role the right permissions', () => {
    expect(hasPermission('admin', 'products:delete')).toBe(true);
    expect(hasPermission('manager', 'products:write')).toBe(true);
    expect(hasPermission('manager', 'products:delete')).toBe(false);
    expect(hasPermission('viewer', 'products:write')).toBe(false);
  });

  it('denies everything when nobody is signed in', () => {
    expect(hasPermission(undefined, 'products:read')).toBe(false);
  });
});
