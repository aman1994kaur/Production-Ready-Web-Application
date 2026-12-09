/**
 * APP LAYOUT: the frame around every signed-in page.
 * --------------------------------------------------
 *   - desktop: fixed sidebar on the left with navigation
 *   - mobile:  a ☰ menu button that opens the navigation
 *   - header:  current user's name/role and a "Sign out" button
 *   - main:    the current page, rendered where <Outlet /> is
 *
 * <Suspense> shows a spinner while a lazily-loaded page's code is downloading.
 */
import { Suspense, useState } from 'react';
import { NavLink, Outlet } from 'react-router';
import { Button, FullPageSpinner } from '@/components/ui';
import { env } from '@/config/env';
import { useCurrentUser, useLogout } from '@/features/auth';
import { cn } from '@/lib/utils/cn';

// Add a new menu item here when you add a new section to the app.
const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', end: true }, // `end`: only active on exactly "/"
  { to: '/products', label: 'Products', end: false },
];

function Navigation({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <nav aria-label="Main" className="flex flex-col gap-1">
      {NAV_ITEMS.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.end}
          onClick={onNavigate}
          // NavLink tells us if it matches the current URL, so we can highlight it.
          className={({ isActive }) =>
            cn(
              'focus-visible:outline-brand-600 rounded-lg px-3 py-2 text-sm font-medium focus-visible:outline-2',
              isActive ? 'bg-brand-50 text-brand-700' : 'text-slate-700 hover:bg-slate-100',
            )
          }
        >
          {item.label}
        </NavLink>
      ))}
    </nav>
  );
}

function Brand() {
  return (
    <div className="flex min-w-0 items-center gap-2 px-3 text-base font-semibold whitespace-nowrap text-slate-900 sm:text-lg">
      <span
        className="bg-brand-600 flex size-8 items-center justify-center rounded-lg text-sm text-white"
        aria-hidden="true"
      >
        S
      </span>
      {env.appName}
    </div>
  );
}

export function AppLayout() {
  const user = useCurrentUser();
  const logout = useLogout();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Invisible until focused with Tab: lets keyboard users jump past the menu. */}
      <a
        href="#main-content"
        className="sr-only z-50 rounded-lg bg-white px-4 py-2 focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:shadow"
      >
        Skip to content
      </a>

      {/* Sidebar: hidden on small screens (`hidden`), shown from large screens up (`lg:flex`). */}
      <aside className="fixed inset-y-0 left-0 hidden w-60 flex-col gap-6 border-r border-slate-200 bg-white px-3 py-5 lg:flex">
        <Brand />
        <Navigation />
      </aside>

      <div className="lg:pl-60">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white/90 px-4 backdrop-blur sm:px-6">
          {/* Menu button + brand: only on small screens */}
          <div className="flex items-center gap-2 lg:hidden">
            <Button
              variant="ghost"
              size="sm"
              aria-label="Open navigation"
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-nav"
              onClick={() => setMobileMenuOpen((open) => !open)}
            >
              <svg
                className="size-5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                aria-hidden="true"
              >
                <path d="M4 6h16M4 12h16M4 18h16" strokeLinecap="round" />
              </svg>
            </Button>
            <Brand />
          </div>

          <div className="ml-auto flex items-center gap-3">
            {user && (
              <div className="hidden text-right sm:block">
                <p className="text-sm font-medium text-slate-900">{user.name}</p>
                <p className="text-xs text-slate-500 capitalize">{user.role}</p>
              </div>
            )}
            <Button
              variant="secondary"
              size="sm"
              loading={logout.isPending}
              onClick={() => logout.mutate()}
            >
              Sign out
            </Button>
          </div>
        </header>

        {mobileMenuOpen && (
          <div id="mobile-nav" className="border-b border-slate-200 bg-white p-3 lg:hidden">
            <Navigation onNavigate={() => setMobileMenuOpen(false)} />
          </div>
        )}

        <main
          id="main-content"
          tabIndex={-1}
          className="mx-auto max-w-7xl px-4 py-6 focus:outline-none sm:px-6 lg:py-8"
        >
          <Suspense fallback={<FullPageSpinner />}>
            <Outlet />
          </Suspense>
        </main>
      </div>
    </div>
  );
}
