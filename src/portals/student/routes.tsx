import { lazy } from "react";
import { usesMocks } from "@/lib/env";
import { AuthLayout } from "@/layouts/AuthLayout";
import { DashboardLayout } from "@/layouts/DashboardLayout";
import { PublicLayout } from "@/layouts/PublicLayout";
import Home from "@/pages/public/Home";
import { page, screens } from "../page";

// Home loads eagerly (first paint); every other page is code-split.
const About = lazy(() => import("@/pages/public/About"));
const Programs = lazy(() => import("@/pages/public/Programs"));
const ProgramDetail = lazy(() => import("@/pages/public/ProgramDetail"));
const AmplifiedTracks = lazy(() => import("@/pages/public/AmplifiedTracks"));
const Students = lazy(() => import("@/pages/public/Students"));
const StudentProfile = lazy(() => import("@/pages/public/StudentProfile"));
const Achievements = lazy(() => import("@/pages/public/Achievements"));
const Projects = lazy(() => import("@/pages/public/Projects"));
const ProjectDetails = lazy(() => import("@/pages/public/ProjectDetails"));
const Events = lazy(() => import("@/pages/public/Events"));
const GetInvolved = lazy(() => import("@/pages/public/GetInvolved"));
const Contact = lazy(() => import("@/pages/public/Contact"));
const Legal = lazy(() => import("@/pages/public/Legal"));
const NotFound = lazy(() => import("@/pages/public/NotFound"));
const Login = lazy(() => import("@/pages/auth/Login"));
const Register = lazy(() => import("@/pages/auth/Register"));

const { lists, work, projects, project, calendar, system, team } = screens;
const insight = () => import("@/modules/workspace/pages/MyResultsPages");

/** Screens that need the server, because their data is shared between people. */
const shared = [
  { path: "/student/calendar", element: page(calendar) },
  { path: "/student/issues", element: page(lists, "IssuesPage", { scope: "mine" }) },
  { path: "/student/meetings", element: page(lists, "MeetingsPage", { scope: "mine" }) },
  { path: "/student/documents", element: page(lists, "DocumentsPage", { scope: "mine" }) },
  { path: "/student/documents/:documentId", element: page(work, "DocumentPage") },
  { path: "/student/analytics", element: page(insight, "MyAnalyticsPage") },
  { path: "/student/portfolio", element: page(insight, "MyPortfolioPage") },
  { path: "/student/search", element: page(system, "SearchPage") },
  { path: "/student/team", element: page(team, "MyTeamPage") },
  { path: "/student/lead", element: page(team, "AssignPage", { scope: "lead" }) },
  { path: "/student/lead/progress", element: page(team, "ProgressPage", { scope: "lead" }) },
  { path: "/student/lead/reviews", element: page(work, "ReviewsPage", { scope: "lead" }) },
  { path: "/student/lead/report", element: page(team, "LeadReportPage") },
  { path: "/student/people/:personId", element: page(() => import("@/modules/workspace/pages/PersonPage")) },
];

export const routes = [
  {
    element: <PublicLayout />,
    children: [
      { path: "/", element: <Home /> },
      { path: "/about", element: <About /> },
      { path: "/programs", element: <Programs /> },
      { path: "/programs/:slug", element: <ProgramDetail /> },
      { path: "/amplified-tracks", element: <AmplifiedTracks /> },
      { path: "/students", element: <Students /> },
      { path: "/students/:id", element: <StudentProfile /> },
      { path: "/achievements", element: <Achievements /> },
      { path: "/projects", element: <Projects /> },
      { path: "/projects/:slug", element: <ProjectDetails /> },
      { path: "/events", element: <Events /> },
      { path: "/get-involved", element: <GetInvolved /> },
      { path: "/contact", element: <Contact /> },
      { path: "/privacy", element: <Legal kind="privacy" /> },
      { path: "/terms", element: <Legal kind="terms" /> },
      { path: "*", element: <NotFound /> },
    ],
  },
  {
    element: <AuthLayout />,
    children: [
      { path: "/login", element: <Login /> },
      { path: "/register", element: <Register /> },
    ],
  },
  {
    element: <DashboardLayout />,
    children: [
      { path: "/student/dashboard", element: page(() => import("@/modules/student/pages/DashboardPage")) },
      { path: "/student/notifications", element: page(() => import("@/modules/student/pages/NotificationsPage")) },
      { path: "/student/profile", element: page(() => import("@/modules/student/pages/ProfilePage")) },
      { path: "/student/progress", element: page(() => import("@/modules/student/pages/ProgressPage")) },
      { path: "/student/reports", element: page(() => import("@/modules/student/pages/ReportsPage")) },
      { path: "/student/achievements", element: page(() => import("@/modules/student/pages/AchievementsPage")) },
      { path: "/student/milestones", element: page(() => import("@/modules/student/pages/MilestonesPage")) },
      { path: "/student/events/:eventId", element: page(() => import("@/modules/student/pages/EventDetailsPage")) },
      ...(usesMocks
        ? [
            { path: "/student/tasks", element: page(() => import("@/modules/student/pages/TasksPage")) },
            { path: "/student/tasks/:taskId", element: page(() => import("@/modules/student/pages/TaskDetailsPage")) },
            { path: "/student/projects", element: page(() => import("@/modules/student/pages/ProjectsPage")) },
            { path: "/student/projects/:projectId", element: page(() => import("@/modules/student/pages/ProjectDetailsPage")) },
            { path: "/student/events", element: page(() => import("@/modules/student/pages/EventsPage")) },
            { path: "/student/leaderboard", element: page(() => import("@/pages/dashboards/student/LeaderboardPage")) },
            ...shared.map(({ path }) => ({ path, element: page(system, "NeedsServer") })),
          ]
        : [
            { path: "/student/events", element: page(() => import("@/modules/workspace/pages/EventsPage")) },
            { path: "/student/tasks", element: page(lists, "BoardPage", { scope: "mine" }) },
            { path: "/student/tasks/:taskId", element: page(work, "TaskRoute") },
            { path: "/student/projects", element: page(projects, "default", { scope: "mine" }) },
            { path: "/student/projects/:projectId", element: page(project) },
            ...shared,
          ]),
    ],
  },
];
