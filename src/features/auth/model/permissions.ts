import type { Role } from './types';

export type Permission = 'products:read' | 'products:write' | 'products:delete' | 'dashboard:read';

/**
 * Frontend permission map, used only to shape the UI (hide buttons, guard routes).
 * The backend remains the source of truth and must enforce the same rules.
 */
const ROLE_PERMISSIONS: Record<Role, readonly Permission[]> = {
  admin: ['dashboard:read', 'products:read', 'products:write', 'products:delete'],
  manager: ['dashboard:read', 'products:read', 'products:write'],
  viewer: ['dashboard:read', 'products:read'],
};

export function hasPermission(role: Role | undefined, permission: Permission): boolean {
  return role ? ROLE_PERMISSIONS[role].includes(permission) : false;
}
