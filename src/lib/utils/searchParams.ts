/** Helpers for reading typed values out of URLSearchParams. */

export function readInt(
  params: URLSearchParams,
  key: string,
  fallback: number,
  { min = 1, max = Number.MAX_SAFE_INTEGER } = {},
): number {
  const raw = Number.parseInt(params.get(key) ?? '', 10);
  if (Number.isNaN(raw)) return fallback;
  return Math.min(Math.max(raw, min), max);
}

export function readEnum<T extends string>(
  params: URLSearchParams,
  key: string,
  allowed: readonly T[],
  fallback: T,
): T;
export function readEnum<T extends string>(
  params: URLSearchParams,
  key: string,
  allowed: readonly T[],
): T | undefined;
export function readEnum<T extends string>(
  params: URLSearchParams,
  key: string,
  allowed: readonly T[],
  fallback?: T,
) {
  const raw = params.get(key);
  return raw && (allowed as readonly string[]).includes(raw) ? (raw as T) : fallback;
}
