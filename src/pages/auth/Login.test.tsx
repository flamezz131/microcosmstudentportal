import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { AuthProvider } from "@/context/AuthContext";
import { ToastProvider } from "@/context/ToastContext";
import { demoAccounts } from "@/data/demoAccounts";
import Login from "@/pages/auth/Login";

function renderLogin(initial = "/login") {
  const router = createMemoryRouter(
    [
      { path: "/login", element: <Login /> },
      { path: "/mentor/dashboard", element: <p>mentor dashboard</p> },
    ],
    { initialEntries: [initial] },
  );
  render(
    <AuthProvider>
      <ToastProvider>
        <RouterProvider router={router} />
      </ToastProvider>
    </AuthProvider>,
  );
  return router;
}

describe("Login gateway", () => {
  it("shows three role cards, then the role-specific form", async () => {
    const user = userEvent.setup();
    renderLogin();
    expect(screen.getByRole("heading", { name: /welcome to sustainability intelligence/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /continue as student/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /continue as administrator/i })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /continue as mentor/i }));
    expect(await screen.findByRole("form", { name: /mentor \/ staff sign in/i })).toBeInTheDocument();
  });

  it("validates the form before signing in", async () => {
    const user = userEvent.setup();
    renderLogin("/login?role=student");
    await user.click(await screen.findByRole("button", { name: /^sign in$/i }));
    expect(await screen.findByText(/email is required/i)).toBeInTheDocument();
    expect(screen.getByText(/password is required/i)).toBeInTheDocument();
  });

  it("toggles password visibility", async () => {
    const user = userEvent.setup();
    renderLogin("/login?role=student");
    const pw = await screen.findByLabelText("Password");
    expect(pw).toHaveAttribute("type", "password");
    await user.click(screen.getByRole("button", { name: /show password/i }));
    expect(pw).toHaveAttribute("type", "text");
  });

  it("signs in with a demo account and goes to the role dashboard", async () => {
    const user = userEvent.setup();
    const router = renderLogin("/login?role=mentor");
    await user.type(await screen.findByLabelText("Email"), demoAccounts.mentor.email);
    await user.type(screen.getByLabelText("Password"), "mentor-demo-pass");
    await user.click(screen.getByRole("button", { name: /^sign in$/i }));
    expect(await screen.findByText("mentor dashboard", {}, { timeout: 3000 })).toBeInTheDocument();
    expect(router.state.location.pathname).toBe("/mentor/dashboard");
  });
});
