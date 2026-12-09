import { formatCurrency } from '@/lib/utils/format';
import type { DashboardSummary } from '../model/types';

/** Accessible bar list: the numbers are in the text, bars are decorative. */
export function CategoryBreakdown({ data }: { data: DashboardSummary['categoryBreakdown'] }) {
  const max = Math.max(...data.map((d) => d.inventoryValue), 1);
  return (
    <ul className="space-y-4">
      {data.map((row) => (
        <li key={row.categoryId}>
          <div className="mb-1 flex justify-between gap-2 text-sm">
            <span className="font-medium text-slate-700">{row.categoryName}</span>
            <span className="text-slate-600 tabular-nums">
              {formatCurrency(row.inventoryValue)} · {row.productCount} items
            </span>
          </div>
          <div className="h-2 rounded-full bg-slate-100" aria-hidden="true">
            <div
              className="bg-brand-500 h-2 rounded-full"
              style={{ width: `${(row.inventoryValue / max) * 100}%` }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}
