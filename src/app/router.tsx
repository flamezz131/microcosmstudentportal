import { lazy } from "react";
import { createBrowserRouter } from "react-router-dom";
import { RequireRole } from "@/app/RequireRole";
import { AuthLayout } from "@/layouts/AuthLayout";
import { DashboardLayout } from "@/layouts/DashboardLayout";
import { PublicLayout } from "@/layouts/PublicLayout";
import { studentRoutes } from "@/modules/student/routes";
import Home from "@/pages/public/Home";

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
const LeaderboardPage = lazy(
  () => import("@/pages/dashboards/student/LeaderboardPage"),
);
const AssistantPage = lazy(
  () => import("@/pages/dashboards/student/AssistantPage"),
);
const MentorDashboard = lazy(
  () => import("@/pages/dashboards/MentorDashboard"),
);
const AdminDashboard = lazy(() => import("@/pages/dashboards/AdminDashboard"));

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
    children: [{ path: "/login", element: <Login /> }],
  },
  {
    element: <DashboardLayout />,
    children: [
      ...studentRoutes,
      {
        path: "/student/leaderboard",
        element: (
          <RequireRole role="student">
            <LeaderboardPage />
          </RequireRole>
        ),
      },
      {
        path: "/student/assistant",
        element: (
          <RequireRole role="student">
            <AssistantPage />
          </RequireRole>
        ),
      },
      {
        path: "/mentor/dashboard",
        element: (
          <RequireRole role="mentor">
            <MentorDashboard />
          </RequireRole>
        ),
      },
      {
        path: "/admin/dashboard",
        element: (
          <RequireRole role="admin">
            <AdminDashboard />
          </RequireRole>
        ),
      },
    ],
  },
];

export const router = createBrowserRouter(routes);
