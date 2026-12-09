/**
 * DASHBOARD PAGE (/)
 * Four number cards on top, then "value by category" and "needs restocking" side by side.
 * While loading, each part shows a skeleton in its own place, so the layout doesn't jump.
 */
import { Link } from 'react-router';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card, ErrorState, Skeleton } from '@/components/ui';
import { useCurrentUser } from '@/features/auth';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { formatCurrency, formatNumber } from '@/lib/utils/format';
import { CategoryBreakdown } from '../components/CategoryBreakdown';
import { LowStockList } from '../components/LowStockList';
import { StatCard } from '../components/StatCard';
import { useDashboardSummary } from '../hooks/useDashboardSummary';

function PanelSkeleton() {
  return (
    <div className="space-y-4" aria-hidden="true">
      {[1, 2, 3, 4].map((n) => (
        <Skeleton key={n} className="h-6 w-full" />
      ))}
    </div>
  );
}

export function DashboardPage() {
  useDocumentTitle('Dashboard');
  const user = useCurrentUser();
  const { data, error, isPending, refetch } = useDashboardSummary();

  if (error) {
    return (
      <>
        <PageHeader title="Dashboard" />
        <Card>
          <ErrorState
            error={error}
            title="Couldn't load the dashboard"
            onRetry={() => void refetch()}
          />
        </Card>
      </>
    );
  }

  const firstName = user?.name.split(' ')[0];

  return (
    <div aria-busy={isPending || undefined}>
      <PageHeader
        title={firstName ? `Welcome back, ${firstName}` : 'Welcome back'}
        description="Here's how your inventory looks today."
      />

      <section aria-label="Key figures" className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Products"
          loading={isPending}
          value={data && formatNumber(data.totalProducts)}
          hint={data && `${formatNumber(data.activeProducts)} active`}
        />
        <StatCard
          label="Inventory value"
          loading={isPending}
          value={data && formatCurrency(data.totalInventoryValue)}
        />
        <StatCard
          label="Low stock"
          tone="warning"
          loading={isPending}
          value={data && formatNumber(data.lowStockCount)}
        />
        <StatCard
          label="Out of stock"
          tone="danger"
          loading={isPending}
          value={data && formatNumber(data.outOfStockCount)}
        />
      </section>

      <div className="grid gap-6 lg:grid-cols-5">
        <Card className="p-5 lg:col-span-3">
          <h2 className="mb-4 text-base font-semibold text-slate-900">Value by category</h2>
          {data ? <CategoryBreakdown data={data.categoryBreakdown} /> : <PanelSkeleton />}
        </Card>

        <Card className="p-5 lg:col-span-2">
          <div className="mb-2 flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900">Needs restocking</h2>
            <Link
              to="/products?sortBy=quantity&sortOrder=asc"
              className="text-brand-700 text-sm hover:underline"
            >
              View all
            </Link>
          </div>
          {data ? <LowStockList products={data.lowStockProducts} /> : <PanelSkeleton />}
        </Card>
      </div>
    </div>
  );
}
