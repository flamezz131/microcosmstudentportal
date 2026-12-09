import { demoAccounts } from "@/data/demoAccounts";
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

export function persistSession(session: DemoSession, remember: boolean): void {
  const store = remember ? localStorage : sessionStorage;
  (remember ? sessionStorage : localStorage).removeItem(STORAGE_KEY);
  store.setItem(STORAGE_KEY, JSON.stringify(session));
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
      return { role: parsed.role, email: parsed.email, name: parsed.name, simulated: true, signedInAt: String(parsed.signedInAt ?? "") };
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
}

export const dashboardPath: Record<Role, string> = {
  student: "/student/dashboard",
  mentor: "/mentor/dashboard",
  admin: "/admin/dashboard",
};
