/**
 * CRASH PAGE: shown if a page throws an unexpected error while drawing,
 * or a page's code fails to download (for example right after a new deployment).
 */
import { isRouteErrorResponse, useRouteError } from 'react-router';
import { Button } from '@/components/ui';

export function RouteErrorPage() {
  const error = useRouteError();

  let message = 'Unknown error';
  if (isRouteErrorResponse(error)) message = `${error.status} ${error.statusText}`;
  else if (error instanceof Error) message = error.message;

  return (
    <main
      role="alert"
      className="flex min-h-screen flex-col items-center justify-center gap-3 p-6 text-center"
    >
      <h1 className="text-xl font-semibold text-slate-900">Something went wrong</h1>
      <p className="max-w-md text-sm text-slate-600">{message}</p>
      <Button onClick={() => window.location.reload()}>Reload the page</Button>
    </main>
  );
}
