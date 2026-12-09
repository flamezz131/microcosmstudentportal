import { env } from "@/lib/env";

/**
 * Minimal HTTP client for the FastAPI backend.
 *
 * Not called anywhere yet: the prototype runs on mock services (VITE_USE_MOCKS=true).
 * When backend endpoints exist, service functions switch from mocks to `apiRequest`.
 * - Sends cookies (credentials: "include") so the backend can use httpOnly session
 *   cookies; tokens are never stored in localStorage.
 * - Never attaches API keys: secrets live on the server only.
 */
export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly detail?: unknown,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export async function apiRequest<T>(path: string, init: RequestInit = {}, timeoutMs = 15_000): Promise<T> {
  if (!path.startsWith("/")) throw new Error(`API path must start with "/": ${path}`);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(`${env.apiBaseUrl}${path}`, {
      ...init,
      credentials: "include",
      signal: controller.signal,
      headers: { Accept: "application/json", "Content-Type": "application/json", ...init.headers },
    });
    if (!res.ok) {
      let detail: unknown;
      try {
        detail = await res.json();
      } catch {
        detail = undefined;
      }
      throw new ApiError(`Request failed: ${res.status} ${res.statusText}`, res.status, detail);
    }
    return (await res.json()) as T;
  } catch (err) {
    if (err instanceof ApiError) throw err;
    if (err instanceof DOMException && err.name === "AbortError") throw new ApiError("Request timed out", 0);
    throw new ApiError(err instanceof Error ? err.message : "Network error", 0);
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Planned backend endpoints (from the portal architecture blueprint, section 8).
 * Listed here so the contract is visible in one place; none are called yet.
 */
export const plannedEndpoints = {
  me: "GET /me",
  student: "GET /students/{id}",
  createTask: "POST /tasks",
  taskStatus: "PATCH /tasks/{id}/status",
  submissions: "POST /submissions",
  review: "POST /submissions/{id}/review",
  events: "GET /events",
  aiChat: "POST /ai/chat",
  aiActionPreview: "POST /ai/actions/preview",
  aiActionConfirm: "POST /ai/actions/confirm",
} as const;
