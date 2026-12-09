import type { Role } from "@/types";

/**
 * Demo-mode accounts for the SIMULATED login. These grant no access to anything:
 * the prototype has no backend session. Real authentication must be implemented
 * by the FastAPI backend (see README → Security).
 */
export const demoAccounts: Record<Role, { email: string; name: string }> = {
  student: { email: "student.demo@si-portal.local", name: "Demo Student" },
  mentor: { email: "mentor.demo@si-portal.local", name: "Demo Mentor" },
  admin: { email: "admin.demo@si-portal.local", name: "Demo Administrator" },
};
