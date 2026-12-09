import { MotionConfig } from "motion/react";
import { useEffect } from "react";
import { RouterProvider } from "react-router-dom";
import { router } from "@/app/router";
import { AuthProvider } from "@/context/AuthContext";
import { ToastProvider } from "@/context/ToastContext";
import { installSpotlight } from "@/lib/spotlight";

/** Root providers. MotionConfig reducedMotion="user" honours the OS "reduce motion" setting for every animation. */
export default function App() {
  // One global pointer listener for the cursor glow on `.spotlight` cards.
  useEffect(() => installSpotlight(), []);
  return (
    <MotionConfig reducedMotion="user">
      <AuthProvider>
        <ToastProvider>
          <RouterProvider router={router} />
        </ToastProvider>
      </AuthProvider>
    </MotionConfig>
  );
}
