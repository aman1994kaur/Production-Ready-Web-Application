/**
 * WHO CAN DO WHAT
 * ---------------
 * Each role gets a list of permissions. The UI uses this to hide buttons and block pages
 * a user isn't allowed to use (e.g. a viewer doesn't see "Delete").
 *
 * IMPORTANT: this is only for a nicer user experience. Anyone can change browser code,
 * so the BACKEND must check permissions too. (The mock API in src/mocks does.)
 */
import type { Role } from './types';

export type Permission = 'dashboard:read' | 'products:read' | 'products:write' | 'products:delete';

const PERMISSIONS_BY_ROLE: Record<Role, Permission[]> = {
  admin: ['dashboard:read', 'products:read', 'products:write', 'products:delete'],
  manager: ['dashboard:read', 'products:read', 'products:write'],
  viewer: ['dashboard:read', 'products:read'],
};

export function hasPermission(role: Role | undefined, permission: Permission): boolean {
  if (!role) return false; // nobody signed in
  return PERMISSIONS_BY_ROLE[role].includes(permission);
}
