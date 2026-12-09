/**
 * SPINNER: the rotating circle shown while something loads.
 *
 * Screen-reader users can't see the animation, so we add hidden text ("Loading") inside a
 * `role="status"` element, which screen readers announce. Pass `label={null}` when the
 * spinner is decoration only (for example inside a button that already says it is busy).
 */
import { cn } from '@/lib/utils/cn';

interface SpinnerProps {
  className?: string;
  label?: string | null;
}

export function Spinner({ className, label = 'Loading' }: SpinnerProps) {
  const circle = (
    <svg
      className={cn('size-5 animate-spin', className)}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeOpacity="0.25" strokeWidth="4" />
      <path
        d="M22 12a10 10 0 0 0-10-10"
        stroke="currentColor"
        strokeWidth="4"
        strokeLinecap="round"
      />
    </svg>
  );

  if (label === null) return circle;

  return (
    <span role="status" className="inline-flex">
      {circle}
      {/* `sr-only` = visible to screen readers only */}
      <span className="sr-only">{label}</span>
    </span>
  );
}

/** A big spinner centred in the page, used while a whole screen is loading. */
export function FullPageSpinner({ label = 'Loading' }: { label?: string }) {
  return (
    <div className="text-brand-600 flex min-h-[50vh] items-center justify-center">
      <Spinner className="size-8" label={label} />
    </div>
  );
}
