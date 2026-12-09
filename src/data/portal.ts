import { BarChart3, CalendarDays, FolderKanban, House, ListChecks, ShieldCheck, Sparkles, UserRound, Users } from "lucide-react";
import type { Role } from "@/types";

/**
 * Portal navigation per role (from the architecture blueprint, section 2:
 * one consistent left rail; actions shown or hidden by permission).
 * Only "Home" is implemented in this phase; the rest are planned.
 */
export const portalNav: Record<Role, { label: string; icon: typeof House; ready: boolean }[]> = {
  student: [
    { label: "Home", icon: House, ready: true },
    { label: "My profile", icon: UserRound, ready: false },
    { label: "My projects", icon: FolderKanban, ready: false },
    { label: "Tasks & milestones", icon: ListChecks, ready: false },
    { label: "Events", icon: CalendarDays, ready: false },
    { label: "My report", icon: BarChart3, ready: false },
    { label: "AI assistant", icon: Sparkles, ready: false },
  ],
  mentor: [
    { label: "Home", icon: House, ready: true },
    { label: "My students", icon: Users, ready: false },
    { label: "Projects & tracks", icon: FolderKanban, ready: false },
    { label: "Tasks & reviews", icon: ListChecks, ready: false },
    { label: "Events", icon: CalendarDays, ready: false },
    { label: "Cohort insights", icon: BarChart3, ready: false },
    { label: "AI assistant", icon: Sparkles, ready: false },
  ],
  admin: [
    { label: "Home", icon: House, ready: true },
    { label: "People & hierarchy", icon: Users, ready: false },
    { label: "Roles & permissions", icon: ShieldCheck, ready: false },
    { label: "All projects", icon: FolderKanban, ready: false },
    { label: "Events management", icon: CalendarDays, ready: false },
    { label: "Reports & audit", icon: BarChart3, ready: false },
    { label: "AI assistant", icon: Sparkles, ready: false },
  ],
};

export const roleLabels: Record<Role, string> = { student: "Student", mentor: "Mentor / Staff", admin: "Administrator" };
