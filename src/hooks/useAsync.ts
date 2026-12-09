import { useCallback, useEffect, useState } from "react";

export type AsyncState<T> =
  | { status: "loading"; data: null; error: null }
  | { status: "success"; data: T; error: null }
  | { status: "error"; data: null; error: Error };

const LOADING = { status: "loading", data: null, error: null } as const;

/**
 * Run an async loader and expose loading / success / error states.
 * Each run is identified by a key built from `deps` and the retry counter;
 * a result is only shown if it belongs to the current key, so stale responses
 * are ignored and "loading" is derived rather than set inside the effect.
 */
export function useAsync<T>(loader: () => Promise<T>, deps: readonly unknown[]): AsyncState<T> & { retry: () => void } {
  const [attempt, setAttempt] = useState(0);
  const key = `${JSON.stringify(deps)}#${attempt}`;
  const [result, setResult] = useState<{ key: string; state: AsyncState<T> } | null>(null);
  const retry = useCallback(() => setAttempt((n) => n + 1), []);

  useEffect(() => {
    let active = true;
    loader().then(
      (data) => active && setResult({ key, state: { status: "success", data, error: null } }),
      (err: unknown) => active && setResult({ key, state: { status: "error", data: null, error: err instanceof Error ? err : new Error(String(err)) } }),
    );
    return () => {
      active = false;
    };
    // `key` already encodes deps and retries; the loader identity is intentionally ignored.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const state = result?.key === key ? result.state : LOADING;
  return { ...state, retry };
}
