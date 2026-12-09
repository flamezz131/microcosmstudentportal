import { Suspense } from "react";
import { Outlet } from "react-router-dom";
import { ScrollManager } from "@/components/common/ScrollManager";
import { PageFallback } from "@/layouts/PublicLayout";

/** Full-screen shell for the login gateway (no public navbar/footer). */
export function AuthLayout() {
  return (
    <>
      <ScrollManager resetOnNavigate />
      <Suspense fallback={<PageFallback />}>
        <Outlet />
      </Suspense>
    </>
  );
}
