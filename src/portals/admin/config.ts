import { BarChart3, ClipboardCheck, FolderKanban, LayoutDashboard, Megaphone, Users } from "lucide-react";
import type { PortalConfig } from "../types";

export const portal: PortalConfig = {
  id: "admin",
  base: "",
  home: "/home",
  login: {
    title: "Admin portal",
    intro: "Every student, mentor and project in one view.",
    points: ["Central dashboard", "People, roles and approvals", "Projects, reviews and reports"],
    register: false,
  },
  samples: [{ label: "Admin", email: "harshavarthan.v@kct.ac.in" }],
  tabs: () => [
    {
      label: "Dashboard",
      icon: LayoutDashboard,
      views: [
        { label: "Overview", to: "/home" },
        { label: "Calendar", to: "/calendar" },
        { label: "Notifications", to: "/notifications" },
      ],
      also: ["/search"],
    },
    {
      label: "People",
      icon: Users,
      views: [
        { label: "Everyone", to: "/people" },
        { label: "Approvals", to: "/people/approvals" },
        { label: "Workload", to: "/workload" },
      ],
    },
    {
      label: "Projects",
      icon: FolderKanban,
      views: [
        { label: "All projects", to: "/projects" },
        { label: "Assign tasks", to: "/assign" },
        { label: "Timeline", to: "/timeline" },
        { label: "Task board", to: "/tasks" },
        { label: "Meetings", to: "/meetings" },
      ],
    },
    {
      label: "Reviews",
      icon: ClipboardCheck,
      views: [
        { label: "Open reviews", to: "/reviews" },
        { label: "Weekly project reports", to: "/reports" },
        { label: "Documents", to: "/documents" },
        { label: "Blockers and risks", to: "/issues" },
      ],
    },
    {
      label: "Insights",
      icon: BarChart3,
      views: [
        { label: "Analytics", to: "/analytics" },
        { label: "Audit log", to: "/audit" },
      ],
    },
    { label: "Events", icon: Megaphone, views: [{ label: "All events", to: "/events" }] },
  ],
};
