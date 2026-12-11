import { lazy } from "react";
import { RequireRole } from "@/app/RequireRole";

const page = (loader: () => Promise<{ default: React.ComponentType }>) => {
  const Page = lazy(loader);
  return (
    <RequireRole role="student">
      <Page />
    </RequireRole>
  );
};

/** Every /student/* screen of the Student Portal module. The router spreads this list in. */
export const studentRoutes = [
  {
    path: "/student/dashboard",
    element: page(() => import("./pages/DashboardPage")),
  },
  {
    path: "/student/profile",
    element: page(() => import("./pages/ProfilePage")),
  },
  {
    path: "/student/projects",
    element: page(() => import("./pages/ProjectsPage")),
  },
  {
    path: "/student/projects/:projectId",
    element: page(() => import("./pages/ProjectDetailsPage")),
  },
  { path: "/student/tasks", element: page(() => import("./pages/TasksPage")) },
  {
    path: "/student/tasks/:taskId",
    element: page(() => import("./pages/TaskDetailsPage")),
  },
  {
    path: "/student/milestones",
    element: page(() => import("./pages/MilestonesPage")),
  },
  {
    path: "/student/progress",
    element: page(() => import("./pages/ProgressPage")),
  },
  {
    path: "/student/events",
    element: page(() => import("./pages/EventsPage")),
  },
  {
    path: "/student/events/:eventId",
    element: page(() => import("./pages/EventDetailsPage")),
  },
  {
    path: "/student/notifications",
    element: page(() => import("./pages/NotificationsPage")),
  },
  {
    path: "/student/reports",
    element: page(() => import("./pages/ReportsPage")),
  },
  {
    path: "/student/achievements",
    element: page(() => import("./pages/AchievementsPage")),
  },
];
