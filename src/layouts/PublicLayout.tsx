import { AnimatePresence, motion, useScroll, useSpring } from "motion/react";
import { Suspense, useEffect } from "react";
import { useLocation, useOutlet } from "react-router-dom";
import { PageTransition } from "@/components/animations/PageTransition";
import { ThemeSwitcher } from "@/components/common/ThemeSwitcher";
import { ScrollManager } from "@/components/common/ScrollManager";
import { Footer } from "@/components/navigation/Footer";
import { Navbar } from "@/components/navigation/Navbar";

export function PageFallback() {
  return (
    <div className="grid min-h-[60vh] place-items-center" role="status" aria-label="Loading page">
      <span className="size-8 animate-spin rounded-full border-2 border-glow border-t-ocean" />
    </div>
  );
}

/** Thin gradient bar at the very top that fills as the reader scrolls the page. */
function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 26, restDelta: 0.001 });
  return <motion.div aria-hidden style={{ scaleX, originX: 0 }} className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-[3px] bg-brand" />;
}

const scrollToTop = () => window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });

/** Public website shell: scroll progress, navbar, curtain-animated page outlet, footer. */
export function PublicLayout() {
  const location = useLocation();
  const outlet = useOutlet();

  // Entering the public site from another layout (e.g. login): start at the top.
  useEffect(() => {
    if (!window.location.hash) scrollToTop();
  }, []);

  return (
    <>
      <ScrollProgress />
      <ScrollManager />
      <Navbar />
      <main id="main" tabIndex={-1} className="outline-none">
        {/* onExitComplete fires while the curtain fully covers the screen, so the jump to the top is never seen. */}
        <AnimatePresence mode="wait" initial={false} onExitComplete={() => !window.location.hash && scrollToTop()}>
          <PageTransition key={location.pathname}>
            <Suspense fallback={<div className="min-h-screen bg-navy pt-40"><PageFallback /></div>}>{outlet}</Suspense>
          </PageTransition>
        </AnimatePresence>
      </main>
      <Footer />
      <ThemeSwitcher />
    </>
  );
}
