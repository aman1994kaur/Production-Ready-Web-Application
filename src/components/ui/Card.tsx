/**
 * CARD: a white box with a border and rounded corners that groups related content.
 * Accepts any <div> props, so you can add padding etc.: <Card className="p-6">...</Card>
 */
import type { HTMLAttributes } from 'react';
import { cn } from '@/lib/utils/cn';

export function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn('rounded-xl border border-slate-200 bg-white shadow-xs', className)}
      {...props}
    />
  );
}
