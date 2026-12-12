import { lazy } from "react";
import { Navigate } from "react-router-dom";
import { AuthLayout } from "@/layouts/AuthLayout";
import { DashboardLayout } from "@/layouts/DashboardLayout";
import { page, screens } from "../page";

const Login = lazy(() => import("@/pages/auth/Login"));
const { lists, work, projects, project, calendar, system, team } = screens;
const people = () => import("@/modules/workspace/pages/PeoplePages");
const insight = () => import("@/modules/workspace/pages/InsightPages");

export const routes = [
  { element: <AuthLayout />, children: [{ path: "/login", element: <Login /> }] },
  {
    element: <DashboardLayout />,
    children: [
      { path: "/home", element: page(() => import("@/modules/workspace/pages/OverviewPage")) },
      { path: "/calendar", element: page(calendar) },
      { path: "/notifications", element: page(system, "NotificationsPage") },
      { path: "/search", element: page(system, "SearchPage") },
      { path: "/people", element: page(people, "PeoplePage") },
      { path: "/people/approvals", element: page(people, "ApprovalsPage") },
      { path: "/workload", element: page(insight, "WorkloadPage") },
      { path: "/projects", element: page(projects) },
      { path: "/assign", element: page(team, "AssignPage", { scope: "admin" }) },
      { path: "/events", element: page(() => import("@/modules/workspace/pages/EventsPage")) },
      { path: "/timeline", element: page(insight, "TimelinePage") },
      { path: "/tasks", element: page(lists, "BoardPage") },
      { path: "/meetings", element: page(lists, "MeetingsPage") },
      { path: "/reviews", element: page(work, "ReviewsPage") },
      { path: "/reports", element: page(team, "ProjectReportsPage") },
      { path: "/documents", element: page(lists, "DocumentsPage") },
      { path: "/issues", element: page(lists, "IssuesPage") },
      { path: "/analytics", element: page(insight, "AnalyticsPage") },
      { path: "/audit", element: page(() => import("@/modules/workspace/pages/AuditPage")) },
      { path: "/tasks/:taskId", element: page(work, "TaskRoute") },
      { path: "/documents/:documentId", element: page(work, "DocumentPage") },
      { path: "/projects/:projectId", element: page(project) },
      { path: "/people/:personId", element: page(() => import("@/modules/workspace/pages/PersonPage")) },
      { path: "*", element: <Navigate to="/home" replace /> },
    ],
  },
];
