import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import type { QueryState } from "@/modules/student/hooks/useStudentData";
import { ApiError } from "@/modules/student/services/errors";
import { env } from "@/lib/env";
import { TOKEN_KEY } from "@/services/auth";
import { dataChanged, dataVersion, onDataChanged } from "@/services/live";

const root = env.apiBaseUrl.replace(/\/$/, "");

function token(): string | null {
  try {
    return sessionStorage.getItem(TOKEN_KEY) ?? localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

/** FastAPI sends a sentence for our own rules, or a list of field problems for a malformed body. */
function readDetail(status: number, data: unknown): string {
  const detail = (data as { detail?: unknown } | null)?.detail;
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail) && detail.length > 0) {
    const { loc, msg } = detail[0] as { loc?: unknown[]; msg?: string };
    const field = String(loc?.filter((x) => typeof x === "string" && x !== "body").pop() ?? "");
    const label = field.replace(/([A-Z])/g, " $1").toLowerCase();
    return label ? `Check the ${label}: ${(msg ?? "not valid").replace(/^String/, "it").toLowerCase()}.` : "Some details are not valid.";
  }
  if (status === 401) return "Please sign in again.";
  if (status === 403) return "You do not have access to this.";
  return "Something went wrong. Please try again.";
}

async function send(method: string, path: string, body?: unknown): Promise<Response> {
  const headers: Record<string, string> = { Accept: "application/json" };
  const t = token();
  if (t) headers.Authorization = `Bearer ${t}`;
  if (body !== undefined) headers["Content-Type"] = "application/json";
  let res: Response;
  try {
    res = await fetch(root + path, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
  } catch {
    throw new ApiError(0, "Cannot reach the server. Check that it is running and try again.");
  }
  if (!res.ok) throw new ApiError(res.status, readDetail(res.status, await res.json().catch(() => null)));
  return res;
}

export async function get<T>(path: string): Promise<T> {
  return (await send("GET", path)).json() as Promise<T>;
}

/** Change something on the server, then refresh every open screen. */
export async function save<T = void>(method: "POST" | "PUT" | "PATCH" | "DELETE", path: string, body?: unknown): Promise<T> {
  const res = await send(method, path, body);
  const data = res.status === 204 ? undefined : await res.json();
  dataChanged();
  return data as T;
}

export async function getBlob(path: string): Promise<Blob> {
  return (await send("GET", path)).blob();
}

/**
 * Load `path` and keep it fresh. Pass null to wait. The last good data stays on screen while it
 * reloads, but never across a change of `path`.
 */
export function useData<T>(path: string | null, options: { pollMs?: number } = {}): QueryState<T> {
  const version = useSyncExternalStore(onDataChanged, dataVersion, dataVersion);
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<{ path: string | null; data: T | null; error: Error | null }>({ path: null, data: null, error: null });

  useEffect(() => {
    if (path === null) return;
    let active = true;
    get<T>(path).then(
      (data) => active && setState({ path, data, error: null }),
      (e: unknown) => active && setState((s) => ({ path, data: s.path === path ? s.data : null, error: e instanceof Error ? e : new Error(String(e)) })),
    );
    return () => {
      active = false;
    };
  }, [path, version, attempt]);

  const refresh = useCallback(() => setAttempt((n) => n + 1), []);
  const { pollMs } = options;
  useEffect(() => {
    if (!pollMs) return;
    const id = setInterval(() => !document.hidden && refresh(), pollMs);
    return () => clearInterval(id);
  }, [pollMs, refresh]);

  const current = state.path === path;
  const data = current ? state.data : null;
  const error = current ? state.error : null;
  return { data, error, loading: data === null && error === null, refresh };
}
