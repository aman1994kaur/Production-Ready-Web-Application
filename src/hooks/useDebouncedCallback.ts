import { useCallback, useEffect, useMemo, useRef } from 'react';

/**
 * Debounces `callback`. Returns stable `run` and `cancel` functions;
 * the latest callback is always used, so callers don't need to memoise it.
 */
export function useDebouncedCallback<Args extends unknown[]>(
  callback: (...args: Args) => void,
  delayMs = 300,
) {
  const callbackRef = useRef(callback);
  const timerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => {
    callbackRef.current = callback;
  }, [callback]);

  const cancel = useCallback(() => clearTimeout(timerRef.current), []);

  // Drop any pending call on unmount.
  useEffect(() => cancel, [cancel]);

  const run = useCallback(
    (...args: Args) => {
      clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => callbackRef.current(...args), delayMs);
    },
    [delayMs],
  );

  return useMemo(() => ({ run, cancel }), [run, cancel]);
}
