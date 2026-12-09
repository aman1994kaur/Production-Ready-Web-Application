/**
 * TOASTER: draws the toasts from toastStore in the bottom-right corner.
 * Rendered once, in AppProviders. `aria-live` makes screen readers read new toasts aloud.
 */
import { cn } from '@/lib/utils/cn';
import { useToastStore, type ToastTone } from './toastStore';

const toneClasses: Record<ToastTone, string> = {
  success: 'border-emerald-200 bg-emerald-50 text-emerald-900',
  error: 'border-red-200 bg-red-50 text-red-900',
  info: 'border-slate-200 bg-white text-slate-900',
};

export function Toaster() {
  // Read only what we need from the store; this component re-renders when these change.
  const toasts = useToastStore((state) => state.toasts);
  const dismiss = useToastStore((state) => state.dismiss);

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 bottom-0 z-50 flex flex-col items-center gap-2 p-4 sm:items-end"
    >
      {toasts.map((t) => (
        <div
          key={t.id}
          role={t.tone === 'error' ? 'alert' : 'status'}
          className={cn(
            'pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-lg border px-4 py-3 text-sm shadow-lg',
            toneClasses[t.tone],
          )}
        >
          <p className="flex-1">{t.message}</p>
          <button
            type="button"
            onClick={() => dismiss(t.id)}
            aria-label="Dismiss notification"
            className="focus-visible:outline-brand-600 rounded opacity-60 hover:opacity-100 focus-visible:outline-2"
          >
            ✕
          </button>
        </div>
      ))}
    </div>
  );
}
