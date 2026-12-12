import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { AuthProvider } from "@/context/AuthContext";
import { ToastProvider } from "@/context/ToastContext";
import { demoAccount } from "@/data/demoAccounts";
import Login from "@/pages/auth/Login";

function renderLogin() {
  const router = createMemoryRouter(
    [
      { path: "/login", element: <Login /> },
      { path: "/student/dashboard", element: <p>student dashboard</p> },
    ],
    { initialEntries: ["/login"] },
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

describe("Student login", () => {
  it("says nothing about the mentor or admin portals", () => {
    renderLogin();
    expect(screen.getByRole("heading", { name: "Student portal" })).toBeInTheDocument();
    expect(document.body.textContent).not.toMatch(/mentor|admin|staff/i);
  });

  it("validates the form before signing in", async () => {
    const user = userEvent.setup();
    renderLogin();
    await user.click(screen.getByRole("button", { name: /^sign in$/i }));
    expect(await screen.findByText(/email is required/i)).toBeInTheDocument();
    expect(screen.getByText(/password is required/i)).toBeInTheDocument();
  });

  it("toggles password visibility", async () => {
    const user = userEvent.setup();
    renderLogin();
    const pw = screen.getByLabelText("Password");
    expect(pw).toHaveAttribute("type", "password");
    await user.click(screen.getByRole("button", { name: /show password/i }));
    expect(pw).toHaveAttribute("type", "text");
  });

  it("signs in with the demo account and opens the dashboard", async () => {
    const user = userEvent.setup();
    const router = renderLogin();
    await user.type(screen.getByLabelText("Email"), demoAccount.email);
    await user.type(screen.getByLabelText("Password"), "student-demo-pass");
    await user.click(screen.getByRole("button", { name: /^sign in$/i }));
    expect(await screen.findByText("student dashboard", {}, { timeout: 3000 })).toBeInTheDocument();
    expect(router.state.location.pathname).toBe("/student/dashboard");
  });
});
