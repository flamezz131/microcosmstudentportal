import { describe, expect, it } from "vitest";
import { demoAccounts } from "@/data/demoAccounts";
import { AuthError, clearSession, loadSession, persistSession, simulatedSignIn } from "@/services/auth";

describe("simulated auth", () => {
  it("signs in with the demo account for the chosen role", async () => {
    const s = await simulatedSignIn({ role: "mentor", email: demoAccounts.mentor.email.toUpperCase(), password: "long-enough" });
    expect(s).toMatchObject({ role: "mentor", email: demoAccounts.mentor.email, simulated: true });
  });

  it("rejects an email that belongs to a different role", async () => {
    await expect(simulatedSignIn({ role: "admin", email: demoAccounts.student.email, password: "long-enough" })).rejects.toBeInstanceOf(AuthError);
  });

  it("rejects short passwords", async () => {
    await expect(simulatedSignIn({ role: "student", email: demoAccounts.student.email, password: "short" })).rejects.toThrow(/at least 8/);
  });

  it("persists to sessionStorage by default and localStorage when remembered", async () => {
    const s = await simulatedSignIn({ role: "student", email: demoAccounts.student.email, password: "long-enough" });
    persistSession(s, false);
    expect(sessionStorage.length).toBe(1);
    persistSession(s, true);
    expect(sessionStorage.length).toBe(0);
    expect(localStorage.length).toBe(1);
    expect(loadSession()?.role).toBe("student");
    clearSession();
    expect(loadSession()).toBeNull();
  });

  it("discards tampered or malformed stored sessions", () => {
    sessionStorage.setItem("si-portal.demo-session", JSON.stringify({ role: "superuser", email: "x", name: "y" }));
    expect(loadSession()).toBeNull();
    sessionStorage.setItem("si-portal.demo-session", "{not json");
    expect(loadSession()).toBeNull();
    expect(sessionStorage.length).toBe(0);
  });
});
