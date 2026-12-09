/**
 * AUTH HOOKS: how components read the session and trigger login/logout.
 * ---------------------------------------------------------------------
 * A "hook" is a function starting with `use` that components call to get data or behaviour.
 *
 *   const user = useCurrentUser();                       // who is signed in (or null)
 *   const canEdit = usePermission('products:write');     // true/false
 *   const login = useLogin();  login.mutate({ email, password });
 *
 * useLogin/useLogout use React Query's `useMutation`, which gives us `isPending` (show a
 * spinner) and `error` (show a message) for free.
 */
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useShallow } from 'zustand/react/shallow';
import { login, logout } from '../api/session';
import { hasPermission, type Permission } from '../model/permissions';
import { useSessionStore } from '../model/sessionStore';

export function useSession() {
  // `useShallow` stops re-renders when the store changes but these three values don't.
  return useSessionStore(
    useShallow((state) => ({ status: state.status, user: state.user, expired: state.expired })),
  );
}

export function useCurrentUser() {
  return useSessionStore((state) => state.user);
}

export function usePermission(permission: Permission): boolean {
  return useSessionStore((state) => hasPermission(state.user?.role, permission));
}

export function useLogin() {
  return useMutation({ mutationFn: login });
}

export function useLogout() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: logout,
    // Throw away all cached data so the next person to sign in can't see the previous user's data.
    onSettled: () => queryClient.clear(),
  });
}
