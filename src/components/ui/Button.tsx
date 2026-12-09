/**
 * BUTTON: our standard button.
 *
 *   <Button onClick={save}>Save</Button>
 *   <Button variant="danger" loading={isDeleting}>Delete</Button>
 *
 * It accepts every normal <button> attribute (onClick, disabled, type...) plus:
 *   variant → colour style, size → sm or md, loading → shows a spinner and disables the button.
 */
import type { ButtonHTMLAttributes } from 'react';
import { buttonClasses, type ButtonSize, type ButtonVariant } from './buttonStyles';
import { Spinner } from './Spinner';

// `extends ButtonHTMLAttributes<...>` = "all the usual <button> props, plus these extra ones".
export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
}

export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled,
  className,
  children,
  type = 'button', // without this, a button inside a <form> would submit the form by default
  ...otherProps // everything else (onClick, aria-label, ...) is passed straight to <button>
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={buttonClasses(variant, size, className)}
      {...otherProps}
    >
      {loading && <Spinner className="size-4" label={null} />}
      {children}
    </button>
  );
}
