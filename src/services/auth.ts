import { demoAccounts } from "@/data/demoAccounts";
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
  role: Role;
  email: string;
  password: string;
}

export const DEMO_MIN_PASSWORD_LENGTH = 8;

export async function simulatedSignIn({ role, email, password }: SignInInput): Promise<DemoSession> {
  await new Promise((r) => setTimeout(r, 600));
  const account = demoAccounts[role];
  if (email.trim().toLowerCase() !== account.email) {
    throw new AuthError(`In demo mode, sign in as ${role} with ${account.email}.`);
  }
  if (password.length < DEMO_MIN_PASSWORD_LENGTH) {
    throw new AuthError(`Password must be at least ${DEMO_MIN_PASSWORD_LENGTH} characters.`);
  }
  const session: DemoSession = { role, email: account.email, name: account.name, simulated: true, signedInAt: new Date().toISOString() };
  return session;
}

interface LoginReply {
  accessToken: string;
  user: { id: string; email: string; name: string; role: string };
}

/**
 * Real sign-in: POST /auth/login on the FastAPI backend.
 * The backend checks the password and decides the role; the role picked on the
 * login screen must match the account, otherwise nothing is stored.
 * Returns the session and the token (stored by persistSession).
 */
export async function backendSignIn({ role, email, password }: SignInInput): Promise<{ session: DemoSession; token: string }> {
  let res: Response;
  try {
    res = await fetch(`${env.apiBaseUrl.replace(/\/$/, "")}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ email: email.trim(), password }),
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
  if (user.role !== role) throw new AuthError(`This account is not a ${role} account. Go back and choose the right role.`);
  return {
    token: reply.accessToken,
    session: { role: user.role, email: user.email, name: user.name, simulated: false, signedInAt: new Date().toISOString() },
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
      return { role: parsed.role, email: parsed.email, name: parsed.name, simulated: parsed.simulated !== false, signedInAt: String(parsed.signedInAt ?? "") };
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

export const dashboardPath: Record<Role, string> = {
  student: "/student/dashboard",
  mentor: "/mentor/dashboard",
  admin: "/admin/dashboard",
};
