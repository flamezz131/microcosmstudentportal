import type { Scope } from "./types";

/** Adds the scope and any other values to an API path. */
export function withScope(path: string, scope: Scope = "", extra: Record<string, string> = {}): string {
  const q = new URLSearchParams({ ...(scope && { scope }), ...extra }).toString();
  return q ? `${path}?${q}` : path;
}
