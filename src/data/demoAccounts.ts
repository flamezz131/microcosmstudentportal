/** Practice-mode account for the SIMULATED login. It gives access to nothing: there is no server behind it. */
export const demoAccount = { email: "student.demo@si-portal.local", name: "Demo Student" };

/** Password of every account made by `python -m app.seed`, which only runs when the server has DEMO_MODE=true. */
export const seededPassword = "demo-password-123";
