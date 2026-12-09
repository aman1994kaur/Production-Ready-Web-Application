import { create } from 'zustand';
import type { User } from './types';

/**
 * Client state for "who is signed in". Server data about the user beyond identity
 * belongs in React Query, not here.
 *  - unknown:        app just started, session restore in progress
 *  - authenticated:  user is known
 *  - anonymous:      no valid session
 */
export type SessionStatus = 'unknown' | 'authenticated' | 'anonymous';

interface SessionState {
  status: SessionStatus;
  user: User | null;
  /** Set when a previously valid session expired, so the login page can explain why. */
  expired: boolean;
  setAuthenticated: (user: User) => void;
  setAnonymous: (options?: { expired?: boolean }) => void;
}

export const useSessionStore = create<SessionState>()((set) => ({
  status: 'unknown',
  user: null,
  expired: false,
  setAuthenticated: (user) => set({ status: 'authenticated', user, expired: false }),
  setAnonymous: ({ expired = false } = {}) => set({ status: 'anonymous', user: null, expired }),
}));
