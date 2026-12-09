/**
 * LOGIN PAGE (/login)
 * After signing in, we send the user back to the page they originally wanted
 * (RequireAuth saved it in `location.state.from`), or to the dashboard.
 */
import { Navigate, useLocation, useNavigate, type Location } from 'react-router';
import { Card, FullPageSpinner } from '@/components/ui';
import { env } from '@/config/env';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { LoginForm } from '../components/LoginForm';
import { useSession } from '../hooks/useAuth';

export function LoginPage() {
  useDocumentTitle('Sign in');
  const { status, expired } = useSession();
  const navigate = useNavigate();
  const location = useLocation();

  const from = (location.state as { from?: Location } | null)?.from;
  const goBackTo = from ? from.pathname + from.search : '/';

  if (status === 'unknown') return <FullPageSpinner label="Restoring session" />;
  // Already signed in (e.g. opened /login in a new tab): skip the form.
  if (status === 'authenticated') return <Navigate to={goBackTo} replace />;

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-12">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <div
            className="bg-brand-600 mx-auto mb-3 flex size-12 items-center justify-center rounded-xl text-xl font-bold text-white"
            aria-hidden="true"
          >
            S
          </div>
          <h1 className="text-2xl font-semibold text-slate-900">Sign in to {env.appName}</h1>
        </div>

        {expired && (
          <p
            role="status"
            className="mb-4 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900"
          >
            Your session expired. Please sign in again.
          </p>
        )}

        <Card className="p-6">
          <LoginForm onSuccess={() => navigate(goBackTo, { replace: true })} />
        </Card>

        {/* Only shown while using the fake API, so testers know which accounts exist. */}
        {env.enableMocks && (
          <div className="mt-6 rounded-lg border border-dashed border-slate-300 p-4 text-xs text-slate-600">
            <p className="mb-1 font-semibold">
              Mock API accounts (password: <code>Password123!</code>)
            </p>
            <ul className="space-y-0.5">
              <li>
                <code>admin@stockpilot.dev</code> – full access
              </li>
              <li>
                <code>manager@stockpilot.dev</code> – create &amp; edit
              </li>
              <li>
                <code>viewer@stockpilot.dev</code> – read only
              </li>
            </ul>
          </div>
        )}
      </div>
    </main>
  );
}
