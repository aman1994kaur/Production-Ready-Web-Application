import type { ReactNode } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router';
import { EmptyState, FullPageSpinner } from '@/components/ui';
import { usePermission, useSession } from '../hooks/useAuth';
import type { Permission } from '../model/permissions';

/** Renders child routes only for signed-in users; otherwise redirects to /login and remembers where to return. */
export function RequireAuth({ children }: { children?: ReactNode }) {
  const { status } = useSession();
  const location = useLocation();

  if (status === 'unknown') return <FullPageSpinner label="Restoring session" />;
  if (status === 'anonymous') return <Navigate to="/login" replace state={{ from: location }} />;
  return children ?? <Outlet />;
}

/** Route-level permission check. The backend must still enforce the same rule. */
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
