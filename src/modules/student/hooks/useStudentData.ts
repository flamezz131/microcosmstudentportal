import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import {
  studentApi,
  studentDataVersion,
  subscribeToStudentData,
} from "../services";
import type { StudentApi } from "../types";

export interface QueryState<T> {
  data: T | null;
  error: Error | null;
  /** True only on the first load. Later refreshes keep the old data on screen. */
  loading: boolean;
  refresh: () => void;
}

/**
 * Load data from the student service. It reloads when `deps` change, when the
 * data changes elsewhere (the practice store), or when `refresh()` is called.
 * Pass `pollMs` to check for news every few seconds while the page is open (used for notifications).
 * It keeps showing the last good data while it reloads, so screens do not flash.
 */
export function useStudentData<T>(
  load: (api: StudentApi) => Promise<T>,
  deps: readonly unknown[] = [],
  options: { pollMs?: number } = {},
): QueryState<T> {
  const version = useSyncExternalStore(
    subscribeToStudentData,
    studentDataVersion,
    studentDataVersion,
  );
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<{
    key: string;
    data: T | null;
    error: Error | null;
  }>({ key: "", data: null, error: null });
  const loadRef = useRef(load);
  useEffect(() => {
    loadRef.current = load;
  });
  const key = `${JSON.stringify(deps)}|${version}|${attempt}`;
  const depKey = JSON.stringify(deps);

  useEffect(() => {
    let active = true;
    loadRef.current(studentApi).then(
      (data) => active && setState({ key, data, error: null }),
      (err: unknown) =>
        active &&
        setState((s) => ({
          key,
          data: s.data,
          error: err instanceof Error ? err : new Error(String(err)),
        })),
    );
    return () => {
      active = false;
    };
  }, [key]);

  // A new route parameter must not show the previous item's data.
  const sameTarget = state.key.startsWith(`${depKey}|`);
  const data = sameTarget ? state.data : null;
  const refresh = useCallback(() => setAttempt((n) => n + 1), []);
  const { pollMs } = options;
  useEffect(() => {
    if (!pollMs) return;
    const id = setInterval(() => {
      if (!document.hidden) refresh();
    }, pollMs);
    return () => clearInterval(id);
  }, [pollMs, refresh]);
  return {
    data,
    error: sameTarget ? state.error : null,
    loading: data === null && (state.error === null || !sameTarget),
    refresh,
  };
}
