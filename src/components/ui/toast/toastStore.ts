/**
 * TOASTS: the small messages that pop up in the corner ("Product deleted.").
 * -------------------------------------------------------------------------
 * The list of visible toasts is GLOBAL state: any part of the app can add one, and the
 * <Toaster> component (rendered once) displays them. We keep that list in a tiny
 * Zustand "store". A store is just an object with data + functions that change the data;
 * components that read from it re-render automatically when it changes.
 *
 * From anywhere (component, hook, or plain function):
 *   toast.success('Saved!');   toast.error('Could not save');
 */
import { create } from 'zustand';

export type ToastTone = 'success' | 'error' | 'info';

export interface Toast {
  id: number;
  tone: ToastTone;
  message: string;
}

interface ToastState {
  toasts: Toast[];
  push: (tone: ToastTone, message: string) => void;
  dismiss: (id: number) => void;
}

let nextId = 1;
const HIDE_AFTER_MS = 5000;

export const useToastStore = create<ToastState>()((set, get) => ({
  toasts: [],

  push: (tone, message) => {
    const id = nextId++;
    // Keep at most 4 toasts on screen: the 3 newest existing ones + this one.
    set((state) => ({ toasts: [...state.toasts.slice(-3), { id, tone, message }] }));
    setTimeout(() => get().dismiss(id), HIDE_AFTER_MS);
  },

  dismiss: (id) => set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) })),
}));

/** Short helpers so callers don't need to know about the store. */
export const toast = {
  success: (message: string) => useToastStore.getState().push('success', message),
  error: (message: string) => useToastStore.getState().push('error', message),
  info: (message: string) => useToastStore.getState().push('info', message),
};
