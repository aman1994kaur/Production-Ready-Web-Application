import { cn } from '@/lib/utils/cn';

/** Decorative placeholder; the surrounding region should carry aria-busy. */
export function Skeleton({ className }: { className?: string }) {
  return (
    <div aria-hidden="true" className={cn('animate-pulse rounded-md bg-slate-200', className)} />
  );
}
