/**
 * STAT CARD: one big number with a label, e.g. "Products: 42".
 * While loading it shows a skeleton instead of the number.
 */
import { Card, Skeleton } from '@/components/ui';
import { cn } from '@/lib/utils/cn';

interface StatCardProps {
  label: string;
  value?: string;
  hint?: string;
  tone?: 'default' | 'warning' | 'danger';
  loading?: boolean;
}

const toneClasses = {
  default: 'text-slate-900',
  warning: 'text-amber-600',
  danger: 'text-red-600',
};

export function StatCard({ label, value, hint, tone = 'default', loading }: StatCardProps) {
  return (
    <Card className="p-5">
      <p className="text-sm font-medium text-slate-500">{label}</p>
      {loading ? (
        <Skeleton className="mt-2 h-8 w-24" />
      ) : (
        <p
          className={cn(
            'mt-1 text-3xl font-semibold tracking-tight tabular-nums',
            toneClasses[tone],
          )}
        >
          {value}
        </p>
      )}
      {hint && <p className="mt-1 text-xs text-slate-500">{hint}</p>}
    </Card>
  );
}
