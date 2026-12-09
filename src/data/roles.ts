import { GraduationCap, ShieldCheck, Users } from "lucide-react";
import type { Role } from "@/types";

/** Copy and visual identity for each role on the login gateway. */
export const roleCards: Record<Role, { title: string; icon: typeof Users; description: string; cta: string; accent: string; points: string[] }> = {
  student: {
    title: "Student",
    icon: GraduationCap,
    description: "Manage your projects, responsibilities, milestones and personal development.",
    cta: "Continue as Student",
    accent: "#14B8D4",
    points: ["Daily tasks and weekly milestones", "Project evidence and submissions", "Your achievement timeline"],
  },
  mentor: {
    title: "Mentor / Staff",
    icon: Users,
    description: "Guide students, coordinate teams, review submissions and monitor project progress.",
    cta: "Continue as Mentor / Staff",
    accent: "#1F5AE0",
    points: ["Cohort overview and at-risk items", "Review and approval queue", "Monthly planning with student leads"],
  },
  admin: {
    title: "Administrator",
    icon: ShieldCheck,
    description: "Manage the organization, users, permissions, programs and overall operations.",
    cta: "Continue as Administrator",
    accent: "#0A1A33",
    points: ["Users, hierarchy and roles", "Scoped permissions with audit", "Organization-wide reporting"],
  },
};

export const roleOrder: Role[] = ["student", "mentor", "admin"];
