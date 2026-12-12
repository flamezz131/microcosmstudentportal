import { Suspense } from "react";
import { Outlet } from "react-router-dom";
import { ScrollManager } from "@/components/common/ScrollManager";
import { usePortalArea } from "@/hooks/usePortalArea";
import { PageFallback } from "@/components/common/PageFallback";

/** Full-screen shell for the login gateway (no public navbar/footer). */
export function AuthLayout() {
  usePortalArea();
  return (
    <>
      <ScrollManager resetOnNavigate />
      <Suspense fallback={<PageFallback />}>
        <Outlet />
      </Suspense>
    </>
  );
}
