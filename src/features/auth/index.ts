// Public API of the auth feature.
export { LoginPage } from './pages/LoginPage';
export { RequireAuth, RequirePermission } from './components/RouteGuards';
export { useCurrentUser, useLogout, usePermission, useSession } from './hooks/useAuth';
export { initAuth, restoreSession, resetAuthForTests } from './api/session';
export { hasPermission, type Permission } from './model/permissions';
export type { Role, User } from './model/types';
