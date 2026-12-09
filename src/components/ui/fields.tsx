/**
 * FORM FIELDS
 * -----------
 * Two levels of building blocks:
 *
 * 1. Plain controls: <Input>, <Select>, <Textarea>
 *    Just a styled box. You add your own <label>.
 *
 * 2. Complete fields: <TextField>, <SelectField>, <TextAreaField>
 *    Label + control + hint text + error message, already wired together for accessibility:
 *      - clicking the label focuses the input (label `htmlFor` = input `id`)
 *      - `aria-invalid` tells screen readers the value is wrong
 *      - `aria-describedby` makes screen readers read the hint/error after the label
 *
 *    <TextField label="Name" required error={errors.name?.message} {...register('name')} />
 *
 * `ref` is accepted as a normal prop (React 19), which lets react-hook-form's `register` work.
 */
import {
  useId,
  type InputHTMLAttributes,
  type ReactNode,
  type Ref,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from 'react';
import { cn } from '@/lib/utils/cn';

// Shared look for every control. `aria-[invalid=true]:` styles apply when the field has an error.
const controlClasses =
  'block w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 shadow-xs ' +
  'placeholder:text-slate-400 focus:outline-2 focus:outline-brand-600 ' +
  'disabled:bg-slate-100 disabled:text-slate-500 ' +
  'aria-[invalid=true]:border-red-500 aria-[invalid=true]:focus:outline-red-600';

type InputProps = InputHTMLAttributes<HTMLInputElement> & { ref?: Ref<HTMLInputElement> };
type SelectProps = SelectHTMLAttributes<HTMLSelectElement> & { ref?: Ref<HTMLSelectElement> };
type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  ref?: Ref<HTMLTextAreaElement>;
};

// ---------------------------------------------------------------------------
// 1. Plain controls
// ---------------------------------------------------------------------------

export function Input({ className, ...props }: InputProps) {
  return <input className={cn(controlClasses, 'h-10', className)} {...props} />;
}

export function Select({ className, ...props }: SelectProps) {
  return <select className={cn(controlClasses, 'h-10 pr-8', className)} {...props} />;
}

export function Textarea({ className, ...props }: TextareaProps) {
  return <textarea className={cn(controlClasses, 'min-h-24 py-2', className)} {...props} />;
}

// ---------------------------------------------------------------------------
// 2. Complete fields
// ---------------------------------------------------------------------------

/** Props every complete field has, on top of the normal input/select/textarea props. */
interface FieldExtras {
  label: string;
  error?: string;
  hint?: string;
  required?: boolean;
  /** Class for the outer wrapper (e.g. to make the field span two columns). */
  wrapperClassName?: string;
}

/**
 * Works out the ids and ARIA attributes shared by all three field types.
 * `useId()` creates an id that is unique on the page, so two fields never clash.
 */
function useFieldIds(error?: string, hint?: string) {
  const id = useId();
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const describedBy = error ? errorId : hint ? hintId : undefined;
  return {
    id,
    hintId,
    errorId,
    controlProps: { id, 'aria-invalid': Boolean(error), 'aria-describedby': describedBy },
  };
}

/** Label on top, then the control, then either the hint or the error underneath. */
function FieldLayout(props: {
  id: string;
  hintId: string;
  errorId: string;
  label: string;
  error?: string;
  hint?: string;
  required?: boolean;
  className?: string;
  children: ReactNode;
}) {
  const { id, hintId, errorId, label, error, hint, required, className, children } = props;
  return (
    <div className={cn('space-y-1.5', className)}>
      <label htmlFor={id} className="block text-sm font-medium text-slate-700">
        {label}
        {/* The star is decoration; `aria-required` on the control tells screen readers instead. */}
        {required && (
          <span className="ml-0.5 text-red-600" aria-hidden="true">
            *
          </span>
        )}
      </label>
      {children}
      {hint && !error && (
        <p id={hintId} className="text-xs text-slate-500">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} className="text-xs font-medium text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}

export function TextField({
  label,
  error,
  hint,
  required,
  wrapperClassName,
  ...inputProps
}: FieldExtras & InputProps) {
  const { id, hintId, errorId, controlProps } = useFieldIds(error, hint);
  return (
    <FieldLayout
      {...{ id, hintId, errorId, label, error, hint, required }}
      className={wrapperClassName}
    >
      <Input {...controlProps} aria-required={required || undefined} {...inputProps} />
    </FieldLayout>
  );
}

export function SelectField({
  label,
  error,
  hint,
  required,
  wrapperClassName,
  ...selectProps
}: FieldExtras & SelectProps) {
  const { id, hintId, errorId, controlProps } = useFieldIds(error, hint);
  return (
    <FieldLayout
      {...{ id, hintId, errorId, label, error, hint, required }}
      className={wrapperClassName}
    >
      <Select {...controlProps} aria-required={required || undefined} {...selectProps} />
    </FieldLayout>
  );
}

export function TextAreaField({
  label,
  error,
  hint,
  required,
  wrapperClassName,
  ...textareaProps
}: FieldExtras & TextareaProps) {
  const { id, hintId, errorId, controlProps } = useFieldIds(error, hint);
  return (
    <FieldLayout
      {...{ id, hintId, errorId, label, error, hint, required }}
      className={wrapperClassName}
    >
      <Textarea {...controlProps} aria-required={required || undefined} {...textareaProps} />
    </FieldLayout>
  );
}
