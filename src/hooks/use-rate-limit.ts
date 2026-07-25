import { useRef, useCallback } from "react";

export function useRateLimit<T extends (...args: any[]) => any>(
  fn: T,
  maxCalls: number,
  timeWindow: number,
): { call: (...args: Parameters<T>) => ReturnType<T> | undefined; reset: () => void; remaining: () => number } {
  const calls = useRef<number[]>([]);

  const call = useCallback(
    (...args: Parameters<T>): ReturnType<T> | undefined => {
      const now = Date.now();
      calls.current = calls.current.filter((t) => now - t < timeWindow);
      if (calls.current.length >= maxCalls) return undefined;
      calls.current.push(now);
      return fn(...args);
    },
    [fn, maxCalls, timeWindow],
  );

  const reset = useCallback(() => {
    calls.current = [];
  }, []);

  const remaining = useCallback(() => {
    const now = Date.now();
    calls.current = calls.current.filter((t) => now - t < timeWindow);
    return maxCalls - calls.current.length;
  }, [maxCalls, timeWindow]);

  return { call, reset, remaining };
}
