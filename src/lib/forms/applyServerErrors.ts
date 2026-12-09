/**
 * SHOWING BACKEND VALIDATION ERRORS NEXT TO FORM FIELDS
 * -----------------------------------------------------
 * Some checks can only be done by the server, e.g. "this SKU is already used".
 * The server replies with:   { error: { details: { sku: ['This SKU is already in use'] } } }
 *
 * This helper takes that error and puts each message under the matching form field
 * (using react-hook-form's `setError`). It returns true if it placed at least one message,
 * so the form knows whether it still needs to show a general error banner.
 */
import type { FieldValues, Path, UseFormSetError } from 'react-hook-form';
import { isApiError } from '@/lib/api';

export function applyServerErrors<Values extends FieldValues>(
  error: unknown,
  setError: UseFormSetError<Values>,
  fieldNames: string[],
): boolean {
  if (!isApiError(error) || !error.details) return false;

  let placedAny = false;
  for (const [field, messages] of Object.entries(error.details)) {
    if (fieldNames.includes(field) && messages[0]) {
      // Move keyboard focus to the first field with a problem.
      setError(
        field as Path<Values>,
        { type: 'server', message: messages[0] },
        { shouldFocus: !placedAny },
      );
      placedAny = true;
    }
  }
  return placedAny;
}
