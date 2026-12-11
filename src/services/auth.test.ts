import { afterEach, describe, expect, it, vi } from "vitest";
import { demoAccounts } from "@/data/demoAccounts";
import { AuthError, backendSignIn, clearSession, loadSession, persistSession, simulatedSignIn, TOKEN_KEY } from "@/services/auth";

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

describe("backend sign-in", () => {
  const reply = (body: unknown, status = 200) =>
    new Response(JSON.stringify(body), {
      status,
      headers: { "Content-Type": "application/json" },
    });
  const ok = {
    accessToken: "tok-123",
    tokenType: "bearer",
    user: {
      id: "u1",
      email: "demo.student@example.edu",
      name: "Demo Student",
      role: "student",
    },
  };

  afterEach(() => {
    vi.unstubAllGlobals();
    clearSession();
  });

  it("returns the session and token from the server", async () => {
    const fetchMock = vi.fn().mockResolvedValue(reply(ok));
    vi.stubGlobal("fetch", fetchMock);
    const { session, token } = await backendSignIn({
      role: "student",
      email: " demo.student@example.edu ",
      password: "demo-password-123",
    });
    expect(token).toBe("tok-123");
    expect(session).toMatchObject({
      role: "student",
      name: "Demo Student",
      simulated: false,
    });
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toMatch(/\/auth\/login$/);
    expect(JSON.parse(String(init.body))).toEqual({
      email: "demo.student@example.edu",
      password: "demo-password-123",
    });
  });

  it("shows the server's message when the password is wrong", async () => {
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValue(
          reply({ detail: "Email or password is wrong." }, 401),
        ),
    );
    await expect(
      backendSignIn({
        role: "student",
        email: "a@b.edu",
        password: "nope-nope",
      }),
    ).rejects.toThrow("Email or password is wrong.");
  });

  it("refuses an account whose role differs from the chosen role", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(reply(ok)));
    await expect(
      backendSignIn({
        role: "admin",
        email: "demo.student@example.edu",
        password: "demo-password-123",
      }),
    ).rejects.toBeInstanceOf(AuthError);
  });

  it("explains a network failure", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("failed")));
    await expect(
      backendSignIn({
        role: "student",
        email: "a@b.edu",
        password: "long-enough",
      }),
    ).rejects.toThrow(/cannot reach the server/i);
  });

  it("stores the token with the session and clears both on sign-out", () => {
    persistSession(
      {
        role: "student",
        email: "a@b.edu",
        name: "A",
        simulated: false,
        signedInAt: "",
      },
      false,
      "tok-123",
    );
    expect(sessionStorage.getItem(TOKEN_KEY)).toBe("tok-123");
    persistSession(
      {
        role: "student",
        email: "a@b.edu",
        name: "A",
        simulated: false,
        signedInAt: "",
      },
      true,
      "tok-456",
    );
    expect(sessionStorage.getItem(TOKEN_KEY)).toBeNull();
    expect(localStorage.getItem(TOKEN_KEY)).toBe("tok-456");
    clearSession();
    expect(localStorage.getItem(TOKEN_KEY)).toBeNull();
  });
});
