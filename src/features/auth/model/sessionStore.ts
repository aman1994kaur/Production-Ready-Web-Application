/**
 * SESSION STORE: "who is signed in right now?"
 * --------------------------------------------
 * Many parts of the app need this (header, route guards, permission checks), so it is
 * global state, kept in a small Zustand store. Components read it with hooks
 * (see ../hooks/useAuth.ts), and only session.ts changes it.
 *
 * status:
 *   'unknown'        → the app just opened and is checking for a saved session
 *   'authenticated'  → a user is signed in
 *   'anonymous'      → nobody is signed in
 */
import { create } from 'zustand';
import type { User } from './types';

export type SessionStatus = 'unknown' | 'authenticated' | 'anonymous';

interface SessionState {
  status: SessionStatus;
  user: User | null;
  /** True when the user WAS signed in but the session ran out, so the login page can say why. */
  expired: boolean;
  setAuthenticated: (user: User) => void;
  setAnonymous: (expired?: boolean) => void;
}

export const useSessionStore = create<SessionState>()((set) => ({
  status: 'unknown',
  user: null,
  expired: false,
  setAuthenticated: (user) => set({ status: 'authenticated', user, expired: false }),
  setAnonymous: (expired = false) => set({ status: 'anonymous', user: null, expired }),
}));
