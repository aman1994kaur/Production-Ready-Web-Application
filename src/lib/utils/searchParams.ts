/**
 * Safely read values from the URL query string (the part after "?").
 * Anyone can type anything into a URL, so we never trust it: we check and fall back to defaults.
 */

/** Reads a whole number, e.g. ?page=3 → 3. Returns `fallback` if missing or not a number. */
export function readInt(
  params: URLSearchParams,
  key: string,
  fallback: number,
  max = 1000,
): number {
  const value = Number.parseInt(params.get(key) ?? '', 10);
  if (Number.isNaN(value)) return fallback;
  return Math.min(Math.max(value, 1), max); // keep it between 1 and max
}

/**
 * Reads a value only if it is one of the `allowed` options, e.g.
 *   ?status=active  with allowed ['active','draft']  → 'active'
 *   ?status=hacked  with allowed ['active','draft']  → undefined
 */
export function readOption<T extends string>(
  params: URLSearchParams,
  key: string,
  allowed: readonly T[],
): T | undefined {
  const value = params.get(key);
  return allowed.find((option) => option === value);
}
