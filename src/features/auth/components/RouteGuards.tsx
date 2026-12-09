/**
 * ROUTE GUARDS: components that decide whether a page may be shown.
 * ----------------------------------------------------------------
 * In routes.tsx we wrap protected pages with them:
 *
 *   <RequireAuth>          → only signed-in users; others are sent to /login
 *   <RequirePermission>    → only users whose role has a given permission
 *
 * `<Outlet />` is React Router's placeholder for "the child route's page goes here".
 */
import type { ReactNode } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router';
import { EmptyState, FullPageSpinner } from '@/components/ui';
import { usePermission, useSession } from '../hooks/useAuth';
import type { Permission } from '../model/permissions';

export function RequireAuth({ children }: { children?: ReactNode }) {
  const { status } = useSession();
  const location = useLocation();

  // Still checking for a saved session: wait instead of wrongly redirecting to login.
  if (status === 'unknown') return <FullPageSpinner label="Restoring session" />;

  // Not signed in: go to /login, and remember this page in `state.from` so we can come back.
  if (status === 'anonymous') return <Navigate to="/login" replace state={{ from: location }} />;

  return children ?? <Outlet />;
}

export function RequirePermission({
  permission,
  children,
}: {
  permission: Permission;
  children?: ReactNode;
}) {
  const allowed = usePermission(permission);
  if (!allowed) {
    return (
      <EmptyState
        title="You don't have access to this page"
        description="Ask an administrator if you think you should."
      />
    );
  }
  return children ?? <Outlet />;
}
