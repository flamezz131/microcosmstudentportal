import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { dashboardPath } from "@/services/auth";
import type { Role } from "@/types";

/**
 * Route guard for the DEMO dashboards. It only improves navigation (it sends
 * signed-out visitors to /login). It is NOT access control: real authorization
 * must be enforced by the backend on every API request.
 */
export function RequireRole({ role, children }: { role: Role; children: ReactNode }) {
  const { session } = useAuth();
  const location = useLocation();
  if (!session) return <Navigate to={`/login?role=${role}`} replace state={{ from: location.pathname }} />;
  if (session.role !== role) return <Navigate to={dashboardPath[session.role]} replace />;
  return <>{children}</>;
}
