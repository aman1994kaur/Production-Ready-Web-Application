/**
 * PUBLIC API OF THE AUTH FEATURE
 * Code outside this folder may only import what is listed here (ESLint enforces it).
 * Everything else in the folder is private and can be changed freely.
 */
export { LoginPage } from './pages/LoginPage';
export { RequireAuth, RequirePermission } from './components/RouteGuards';
export { useCurrentUser, useLogout, usePermission, useSession } from './hooks/useAuth';
export { initAuth, restoreSession, resetAuthForTests } from './api/session';
export { hasPermission, type Permission } from './model/permissions';
export type { Role, User } from './model/types';
