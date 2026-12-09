import { useEffect } from "react";
import { useLocation } from "react-router-dom";

/**
 * Scrolls to a #hash target after navigation. The target may belong to a page that
 * mounts only after the outgoing page's exit animation, so we look for it a few times
 * (up to ~1.5 s) instead of once.
 *
 * Scrolling to the top on a page change is done by the layout:
 * - PublicLayout: in AnimatePresence's onExitComplete, while the curtain covers the screen;
 * - other layouts (`resetOnNavigate`): right away, because they have no page transition.
 */
export function ScrollManager({ resetOnNavigate = false }: { resetOnNavigate?: boolean }) {
  const { pathname, hash, search } = useLocation();
  useEffect(() => {
    if (hash) {
      const id = decodeURIComponent(hash.slice(1));
      let tries = 0;
      let timer = 0;
      const attempt = () => {
        const el = document.getElementById(id);
        if (el) {
          el.scrollIntoView({ behavior: "smooth", block: "start" });
          return;
        }
        if (++tries < 12) timer = window.setTimeout(attempt, 125);
      };
      timer = window.setTimeout(attempt, 120);
      return () => window.clearTimeout(timer);
    }
    if (resetOnNavigate) window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
    return undefined;
  }, [pathname, hash, search, resetOnNavigate]);
  return null;
}
