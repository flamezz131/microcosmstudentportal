import { lazy } from "react";
import { Navigate } from "react-router-dom";
import { AuthLayout } from "@/layouts/AuthLayout";
import { DashboardLayout } from "@/layouts/DashboardLayout";
import { page, screens } from "../page";

const Login = lazy(() => import("@/pages/auth/Login"));
const { lists, work, projects, project, calendar, system, team } = screens;
const person = () => import("@/modules/workspace/pages/PersonPage");
const mentoring = { scope: "mentor" };
const lead = { scope: "lead" };
const mine = { scope: "mine" };

export const routes = [
  { element: <AuthLayout />, children: [{ path: "/login", element: <Login /> }] },
  {
    element: <DashboardLayout />,
    children: [
      { path: "/home", element: page(() => import("@/modules/workspace/pages/OverviewPage"), "default", mentoring) },
      { path: "/calendar", element: page(calendar) },
      { path: "/notifications", element: page(system, "NotificationsPage") },
      { path: "/search", element: page(system, "SearchPage") },
      { path: "/events", element: page(() => import("@/modules/workspace/pages/EventsPage")) },
      // Guiding projects
      { path: "/assign", element: page(team, "AssignPage", mentoring) },
      { path: "/tasks", element: page(lists, "BoardPage", mentoring) },
      { path: "/progress-overview", element: page(team, "ProgressPage", mentoring) },
      { path: "/people", element: page(() => import("@/modules/workspace/pages/MyStudentsPage")) },
      { path: "/projects", element: page(projects, "default", mentoring) },
      { path: "/meetings", element: page(lists, "MeetingsPage", mentoring) },
      { path: "/issues", element: page(lists, "IssuesPage", mentoring) },
      { path: "/reviews", element: page(work, "ReviewsPage", mentoring) },
      { path: "/documents", element: page(lists, "DocumentsPage", mentoring) },
      { path: "/reports", element: page(team, "ProjectReportsPage", mentoring) },
      // A student mentor's own work
      { path: "/my/tasks", element: page(lists, "BoardPage", mine) },
      { path: "/my/projects", element: page(projects, "default", mine) },
      { path: "/my/documents", element: page(lists, "DocumentsPage", mine) },
      { path: "/my/issues", element: page(lists, "IssuesPage", mine) },
      { path: "/progress", element: page(() => import("@/modules/student/pages/ProgressPage")) },
      { path: "/profile", element: page(() => import("@/modules/student/pages/ProfilePage")) },
      { path: "/team", element: page(team, "MyTeamPage") },
      { path: "/lead", element: page(team, "AssignPage", lead) },
      { path: "/lead/progress", element: page(team, "ProgressPage", lead) },
      { path: "/lead/reviews", element: page(work, "ReviewsPage", lead) },
      { path: "/lead/report", element: page(team, "LeadReportPage") },
      // One record
      { path: "/tasks/:taskId", element: page(work, "TaskRoute") },
      { path: "/documents/:documentId", element: page(work, "DocumentPage") },
      { path: "/projects/:projectId", element: page(project) },
      { path: "/people/:personId", element: page(person) },
      { path: "*", element: <Navigate to="/home" replace /> },
    ],
  },
];
