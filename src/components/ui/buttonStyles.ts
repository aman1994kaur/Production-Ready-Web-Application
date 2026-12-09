/**
 * Button looks, kept separate from the Button component so that LINKS can look like
 * buttons too (e.g. a "New product" link): <Link className={buttonClasses('primary')}>.
 *
 * The strings are Tailwind CSS classes: each one is a tiny style, e.g.
 *   bg-brand-600 = background colour, text-white = white text, rounded-lg = rounded corners,
 *   hover:...    = style while the mouse is over it, disabled:... = style when disabled.
 */
import { cn } from '@/lib/utils/cn';

export type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'ghost';
export type ButtonSize = 'sm' | 'md';

const variantClasses: Record<ButtonVariant, string> = {
  primary: 'bg-brand-600 text-white hover:bg-brand-700 disabled:bg-brand-600/60',
  secondary:
    'border border-slate-300 bg-white text-slate-800 hover:bg-slate-50 disabled:text-slate-400',
  danger: 'bg-red-600 text-white hover:bg-red-700 disabled:bg-red-600/60',
  ghost: 'text-slate-700 hover:bg-slate-100 disabled:text-slate-400',
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'h-8 px-3 text-sm gap-1.5',
  md: 'h-10 px-4 text-sm gap-2',
};

export function buttonClasses(
  variant: ButtonVariant = 'primary',
  size: ButtonSize = 'md',
  extra?: string,
): string {
  return cn(
    'inline-flex items-center justify-center rounded-lg font-medium whitespace-nowrap transition-colors',
    // A clear outline when reached with the Tab key (important for keyboard users).
    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600',
    'disabled:cursor-not-allowed',
    variantClasses[variant],
    sizeClasses[size],
    extra,
  );
}
