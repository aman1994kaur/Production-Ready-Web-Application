/** 404 PAGE: shown for any URL that doesn't match a route. */
import { Link } from 'react-router';
import { buttonClasses, EmptyState } from '@/components/ui';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';

export function NotFoundPage() {
  useDocumentTitle('Page not found');
  return (
    <EmptyState
      title="Page not found"
      description="The page you're looking for doesn't exist or has moved."
      action={
        <Link to="/" className={buttonClasses('secondary', 'sm')}>
          Go to dashboard
        </Link>
      }
    />
  );
}
