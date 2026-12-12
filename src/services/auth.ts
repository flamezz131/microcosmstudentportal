import { portal } from "@portal/config";
import { demoAccount } from "@/data/demoAccounts";
import { env } from "@/lib/env";
import type { DemoSession, Role } from "@/types";

/**
 * SIMULATED authentication for the prototype.
 *
 * This is NOT security: anything in the browser can be changed by the user.
 * It only lets the demo navigate to role dashboards. Production login,
 * sessions and authorization must be enforced by the FastAPI backend and the
 * database (row-level security), never by this file.
 */
const STORAGE_KEY = "si-portal.demo-session";
/** Same key the student service reads (modules/student/services/httpApi.ts). */
export const TOKEN_KEY = "portal.accessToken";

/** true when the portal is connected to the real FastAPI backend (VITE_USE_MOCKS=false). */
export const usesBackend = !env.useMocks;

export class AuthError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "AuthError";
  }
}

export interface SignInInput {
  email: string;
  password: string;
}

export const DEMO_MIN_PASSWORD_LENGTH = 8;

export async function simulatedSignIn({ email, password }: SignInInput): Promise<DemoSession> {
  await new Promise((r) => setTimeout(r, 600));
  if (portal.id !== "student") throw new AuthError("This portal needs the server. Start it with: npm run portal");
  if (email.trim().toLowerCase() !== demoAccount.email) {
    throw new AuthError(`In demo mode, sign in with ${demoAccount.email}.`);
  }
  if (password.length < DEMO_MIN_PASSWORD_LENGTH) {
    throw new AuthError(`Password must be at least ${DEMO_MIN_PASSWORD_LENGTH} characters.`);
  }
  const session: DemoSession = { id: "demo", role: "student", email: demoAccount.email, name: demoAccount.name, simulated: true, signedInAt: new Date().toISOString() };
  return session;
}

interface LoginReply {
  accessToken: string;
  user: { id: string; email: string; name: string; role: string };
}

/**
 * Real sign-in: POST /auth/login on the FastAPI backend.
 * The backend checks the password, and that this person may use this portal. A wrong portal and a
 * wrong password get the same answer, so a login page never reveals that another portal exists.
 * Returns the session and the token (stored by persistSession).
 */
export async function backendSignIn({ email, password }: SignInInput): Promise<{ session: DemoSession; token: string }> {
  let res: Response;
  try {
    res = await fetch(`${env.apiBaseUrl.replace(/\/$/, "")}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ email: email.trim(), password, portal: portal.id }),
    });
  } catch {
    throw new AuthError("Cannot reach the server. Check your connection and try again.");
  }
  const data: unknown = await res.json().catch(() => null);
  if (!res.ok) {
    const detail = (data as { detail?: unknown } | null)?.detail;
    throw new AuthError(typeof detail === "string" ? detail : "Sign-in failed. Please try again.");
  }
  const reply = data as Partial<LoginReply> | null;
  const user = reply?.user;
  if (!reply?.accessToken || !user || !isRole(user.role)) throw new AuthError("The server sent an unexpected answer.");
  return {
    token: reply.accessToken,
    session: { id: user.id, role: user.role, email: user.email, name: user.name, simulated: false, signedInAt: new Date().toISOString() },
  };
}

/** Sign in the way this build is set up: through the backend, or the practice sign-in. */
export async function signInForBuild(input: SignInInput): Promise<{ session: DemoSession; token: string | null }> {
  if (usesBackend) return backendSignIn(input);
  return { session: await simulatedSignIn(input), token: null };
}

export function persistSession(session: DemoSession, remember: boolean, token: string | null = null): void {
  const store = remember ? localStorage : sessionStorage;
  (remember ? sessionStorage : localStorage).removeItem(STORAGE_KEY);
  (remember ? sessionStorage : localStorage).removeItem(TOKEN_KEY);
  store.setItem(STORAGE_KEY, JSON.stringify(session));
  if (token) store.setItem(TOKEN_KEY, token);
  else store.removeItem(TOKEN_KEY);
}

function isRole(v: unknown): v is Role {
  return v === "student" || v === "mentor" || v === "admin";
}

/** Read a stored demo session, discarding anything malformed. */
export function loadSession(): DemoSession | null {
  const raw = sessionStorage.getItem(STORAGE_KEY) ?? localStorage.getItem(STORAGE_KEY);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<DemoSession>;
    if (isRole(parsed.role) && typeof parsed.email === "string" && typeof parsed.name === "string") {
      // A backend build needs a real token. A leftover practice session (or one whose token is gone) is signed out.
      const hasToken = !!(sessionStorage.getItem(TOKEN_KEY) ?? localStorage.getItem(TOKEN_KEY));
      if (usesBackend && (parsed.simulated !== false || !hasToken)) {
        clearSession();
        return null;
      }
      return { id: String(parsed.id ?? ""), role: parsed.role, email: parsed.email, name: parsed.name, simulated: parsed.simulated !== false, signedInAt: String(parsed.signedInAt ?? "") };
    }
  } catch {
    // fall through: corrupted storage is treated as signed out
  }
  clearSession();
  return null;
}

export function clearSession(): void {
  sessionStorage.removeItem(STORAGE_KEY);
  localStorage.removeItem(STORAGE_KEY);
  sessionStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(TOKEN_KEY);
}
