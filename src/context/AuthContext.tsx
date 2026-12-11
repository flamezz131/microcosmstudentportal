import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { clearSession, loadSession, persistSession, signInForBuild, type SignInInput } from "@/services/auth";
import type { DemoSession } from "@/types";

interface AuthContextValue {
  session: DemoSession | null;
  signIn: (input: SignInInput & { remember: boolean }) => Promise<DemoSession>;
  signOut: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

/** Holds the signed-in session: the practice one in demo builds, or the real one from the backend (VITE_USE_MOCKS=false). See services/auth.ts. */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<DemoSession | null>(() => loadSession());

  const signIn = useCallback(async ({ remember, ...input }: SignInInput & { remember: boolean }) => {
    const { session: s, token } = await signInForBuild(input);
    persistSession(s, remember, token);
    setSession(s);
    return s;
  }, []);

  const signOut = useCallback(() => {
    clearSession();
    setSession(null);
  }, []);

  const value = useMemo(() => ({ session, signIn, signOut }), [session, signIn, signOut]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
