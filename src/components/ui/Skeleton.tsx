/**
 * SKELETON: a grey pulsing block shown in place of content that is still loading.
 * It gives the page its final shape straight away, so nothing "jumps" when data arrives.
 * Set the size with classes: <Skeleton className="h-4 w-32" />
 * `aria-hidden` hides it from screen readers (the surrounding area says it is busy instead).
 */
import { cn } from '@/lib/utils/cn';

export function Skeleton({ className }: { className?: string }) {
  return (
    <div aria-hidden="true" className={cn('animate-pulse rounded-md bg-slate-200', className)} />
  );
}
