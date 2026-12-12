import { ClipboardCheck, FolderKanban, House, ListChecks, Megaphone, NotebookPen, Users, UsersRound } from "lucide-react";
import type { PortalConfig, Tab } from "../types";

const home: Tab = {
  label: "Home",
  icon: House,
  views: [
    { label: "Overview", to: "/home" },
    { label: "Calendar", to: "/calendar" },
    { label: "Notifications", to: "/notifications" },
  ],
  also: ["/search"],
};
const reviews: Tab = {
  label: "Reviews",
  icon: ClipboardCheck,
  views: [
    { label: "Waiting for me", to: "/reviews" },
    { label: "Documents", to: "/documents" },
    { label: "Weekly project reports", to: "/reports" },
  ],
};

const events: Tab = { label: "Events", icon: Megaphone, views: [{ label: "All events", to: "/events" }] };

/** A staff mentor guides projects and nothing else. */
const staff: Tab[] = [
  home,
  {
    label: "Projects",
    icon: FolderKanban,
    views: [
      { label: "My projects", to: "/projects" },
      { label: "Sessions and meetings", to: "/meetings" },
      { label: "Blockers and risks", to: "/issues" },
    ],
  },
  {
    label: "Daily Tasks",
    icon: ListChecks,
    views: [
      { label: "Assign tasks", to: "/assign" },
      { label: "Task board", to: "/tasks" },
    ],
  },
  {
    label: "Students",
    icon: Users,
    views: [
      { label: "Progress", to: "/progress-overview" },
      { label: "My students", to: "/people" },
    ],
  },
  reviews,
  events,
];

/** A student mentor also has projects of their own, and may lead one. */
const studentMentor = (leads: boolean): Tab[] => [
  home,
  {
    label: "Mentoring",
    icon: Users,
    views: [
      { label: "Assign tasks", to: "/assign" },
      { label: "Task board", to: "/tasks" },
      { label: "Progress", to: "/progress-overview" },
      { label: "Students", to: "/people" },
      { label: "Projects", to: "/projects" },
      { label: "Sessions", to: "/meetings" },
      { label: "Blockers", to: "/issues" },
    ],
  },
  reviews,
  {
    label: "My Work",
    icon: NotebookPen,
    views: [
      { label: "Tasks", to: "/my/tasks" },
      { label: "Projects", to: "/my/projects" },
      { label: "Weekly update", to: "/progress" },
      { label: "Documents", to: "/my/documents" },
      { label: "Blockers", to: "/my/issues" },
      { label: "Profile", to: "/profile" },
    ],
  },
  leads
    ? {
        label: "Team Lead",
        icon: UsersRound,
        views: [
          { label: "Assign tasks", to: "/lead" },
          { label: "Team progress", to: "/lead/progress" },
          { label: "Reviews", to: "/lead/reviews" },
          { label: "Weekly project report", to: "/lead/report" },
        ],
      }
    : { label: "My Team", icon: UsersRound, views: [{ label: "Team", to: "/team" }] },
  events,
];

export const portal: PortalConfig = {
  id: "mentor",
  base: "",
  home: "/home",
  login: {
    title: "Mentor portal",
    intro: "Guide your students, assign their daily tasks and review their work.",
    points: ["Your projects and students only", "Daily tasks and progress", "Reviews and weekly project reports"],
    register: false,
  },
  samples: [
    { label: "Staff mentor", email: "vishnunarayan.mn@kct.ac.in" },
    { label: "Student mentor", email: "24bad075@kct.ac.in" },
  ],
  tabs: (me) => (me.designation === "staff_mentor" ? staff : studentMentor(me.leads.length > 0)),
};
