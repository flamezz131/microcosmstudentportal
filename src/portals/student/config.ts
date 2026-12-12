import { FileText, House, ListChecks, Megaphone, UserRound, Users, UsersRound } from "lucide-react";
import { usesMocks } from "@/lib/env";
import type { PortalConfig } from "../types";

const at = (path: string) => `/student${path}`;

export const portal: PortalConfig = {
  id: "student",
  base: "/student",
  home: "/student/dashboard",
  login: {
    title: "Student portal",
    intro: "Your projects, tasks and weekly reports in one place.",
    points: ["Daily tasks and project milestones", "Reports, reviews and feedback", "Your results and portfolio"],
    register: true,
  },
  samples: [
    { label: "Student", email: "25bad077@kct.ac.in" },
    { label: "Team lead", email: "25bee126@kct.ac.in" },
  ],
  tabs: (me) => [
    {
      label: "Home",
      icon: House,
      views: [
        { label: "Overview", to: at("/dashboard") },
        { label: "Calendar", to: at("/calendar") },
        { label: "Notifications", to: at("/notifications") },
      ],
      also: [at("/search")],
    },
    {
      label: "My Work",
      icon: ListChecks,
      views: [
        { label: "Tasks", to: at("/tasks") },
        { label: "Projects", to: at("/projects") },
        { label: "Blockers", to: at("/issues") },
        { label: "Meetings", to: at("/meetings") },
      ],
    },
    {
      label: "Reports",
      icon: FileText,
      views: [
        { label: "Weekly update", to: at("/progress") },
        { label: "Documents", to: at("/documents") },
        { label: "Full report", to: at("/reports") },
      ],
    },
    {
      label: "Profile",
      icon: UserRound,
      views: [
        { label: "My profile", to: at("/profile") },
        { label: "Results", to: at("/analytics") },
        { label: "Portfolio", to: at("/portfolio") },
        { label: "Achievements", to: at("/achievements") },
      ],
      // Sample data only, so it is offered in practice mode.
      also: usesMocks ? [at("/leaderboard")] : [],
    },
    me.leads.length > 0
      ? {
          label: "Team Lead",
          icon: Users,
          views: [
            { label: "Assign tasks", to: at("/lead") },
            { label: "Team progress", to: at("/lead/progress") },
            { label: "Reviews", to: at("/lead/reviews") },
            { label: "Weekly project report", to: at("/lead/report") },
          ],
          also: [at("/people")],
        }
      : { label: "My Team", icon: UsersRound, views: [{ label: "Team", to: at("/team") }] },
    { label: "Events", icon: Megaphone, views: [{ label: "All events", to: at("/events") }] },
  ],
};
