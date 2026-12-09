/**
 * DEBOUNCING: "wait until the user stops typing"
 * ----------------------------------------------
 * If we searched on every key press, typing "desk" would send 4 requests (d, de, des, desk).
 * A debounced function waits until there has been no new call for `delayMs` milliseconds,
 * then runs once with the latest value.
 *
 * Usage:
 *   const search = useDebouncedCallback((text: string) => doSearch(text), 300);
 *   search.run('d'); search.run('de'); search.run('desk');   // only doSearch('desk') happens
 *   search.cancel();                                          // forget a pending call
 *
 * `useRef` stores values that survive re-renders without causing one (here: the timer id
 * and the latest callback).
 */
import { useCallback, useEffect, useMemo, useRef } from 'react';

export function useDebouncedCallback<Args extends unknown[]>(
  callback: (...args: Args) => void,
  delayMs = 300,
) {
  const timerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const callbackRef = useRef(callback);

  // Always remember the newest version of `callback`.
  useEffect(() => {
    callbackRef.current = callback;
  }, [callback]);

  const cancel = useCallback(() => clearTimeout(timerRef.current), []);

  // When the component disappears, cancel anything still waiting.
  useEffect(() => cancel, [cancel]);

  const run = useCallback(
    (...args: Args) => {
      clearTimeout(timerRef.current); // throw away the previous pending call
      timerRef.current = setTimeout(() => callbackRef.current(...args), delayMs);
    },
    [delayMs],
  );

  // useMemo keeps returning the same object, so other hooks can safely depend on it.
  return useMemo(() => ({ run, cancel }), [run, cancel]);
}
