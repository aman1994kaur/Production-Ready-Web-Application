import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useShallow } from 'zustand/react/shallow';
import { login, logout } from '../api/session';
import { hasPermission, type Permission } from '../model/permissions';
import { useSessionStore } from '../model/sessionStore';

export function useSession() {
  return useSessionStore(
    useShallow((s) => ({ status: s.status, user: s.user, expired: s.expired })),
  );
}

export function useCurrentUser() {
  return useSessionStore((s) => s.user);
}

export function usePermission(permission: Permission): boolean {
  return useSessionStore((s) => hasPermission(s.user?.role, permission));
}

export function useLogin() {
  return useMutation({ mutationFn: login });
}

export function useLogout() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: logout,
    // Drop every cached response so the next user never sees the previous user's data.
    onSettled: () => queryClient.clear(),
  });
}
