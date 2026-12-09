import { describe, expect, it } from 'vitest';
import { hasPermission } from './permissions';

describe('hasPermission', () => {
  it('grants by role', () => {
    expect(hasPermission('admin', 'products:delete')).toBe(true);
    expect(hasPermission('manager', 'products:write')).toBe(true);
    expect(hasPermission('manager', 'products:delete')).toBe(false);
    expect(hasPermission('viewer', 'products:write')).toBe(false);
  });

  it('denies when there is no user', () => {
    expect(hasPermission(undefined, 'products:read')).toBe(false);
  });
});
