import type { FieldValues, Path, UseFormSetError } from 'react-hook-form';
import { isApiError } from '@/lib/api';

/**
 * Maps backend field errors (`error.details`) onto react-hook-form fields.
 * Returns true if at least one field error was applied, so the caller can
 * decide whether to also show a general error banner.
 */
export function applyServerErrors<T extends FieldValues>(
  error: unknown,
  setError: UseFormSetError<T>,
  knownFields: readonly Path<T>[],
): boolean {
  if (!isApiError(error) || !error.details) return false;
  let applied = false;
  for (const [field, messages] of Object.entries(error.details)) {
    if ((knownFields as readonly string[]).includes(field) && messages[0]) {
      setError(
        field as Path<T>,
        { type: 'server', message: messages[0] },
        { shouldFocus: !applied },
      );
      applied = true;
    }
  }
  return applied;
}
