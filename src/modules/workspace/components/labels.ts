import type { Role } from "@/types";
import type { DocumentKind, TeamRole } from "../types";

export const documentKinds: Record<DocumentKind, string> = { weekly_report: "Weekly report", report: "Technical report", deliverable: "Deliverable", other: "Document" };

export const roleNames: Record<Role, string> = { student: "Student", mentor: "Staff mentor", admin: "Admin" };
export const teamRoleNames: Record<TeamRole, string> = { member: "Member", lead: "Team lead", mentor: "Mentor" };
