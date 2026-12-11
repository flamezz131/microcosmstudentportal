import {
  Award,
  Bell,
  FileText,
  Flag,
  UserRound,
  BarChart3,
  CalendarDays,
  FolderKanban,
  House,
  ListChecks,
  NotebookPen,
  ShieldCheck,
  Sparkles,
  Trophy,
  Users,
} from "lucide-react";
import type { Role } from "@/types";

/**
 * Portal navigation per role (from the architecture blueprint, section 2:
 * one consistent left rail; actions shown or hidden by permission).
 * Only "Home" is implemented in this phase; the rest are planned.
 */
export const portalNav: Record<
  Role,
  { label: string; icon: typeof House; ready: boolean; to?: string }[]
> = {
  student: [
    { label: "Home", icon: House, ready: true, to: "/student/dashboard" },
    { label: "Profile", icon: UserRound, ready: true, to: "/student/profile" },
    {
      label: "Projects",
      icon: FolderKanban,
      ready: true,
      to: "/student/projects",
    },
    { label: "Tasks", icon: ListChecks, ready: true, to: "/student/tasks" },
    { label: "Milestones", icon: Flag, ready: true, to: "/student/milestones" },
    {
      label: "Progress",
      icon: NotebookPen,
      ready: true,
      to: "/student/progress",
    },
    { label: "Events", icon: CalendarDays, ready: true, to: "/student/events" },
    {
      label: "Notifications",
      icon: Bell,
      ready: true,
      to: "/student/notifications",
    },
    { label: "Reports", icon: FileText, ready: true, to: "/student/reports" },
    {
      label: "Achievements",
      icon: Award,
      ready: true,
      to: "/student/achievements",
    },
    {
      label: "Leaderboard",
      icon: Trophy,
      ready: true,
      to: "/student/leaderboard",
    },
    {
      label: "AI assistant",
      icon: Sparkles,
      ready: true,
      to: "/student/assistant",
    },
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

export const roleLabels: Record<Role, string> = {
  student: "Student",
  mentor: "Mentor / Staff",
  admin: "Administrator",
};
