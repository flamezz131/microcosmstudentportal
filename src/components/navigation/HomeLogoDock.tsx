import { motion, useScroll, useTransform } from "motion/react";
import { useEffect, useState, type RefObject } from "react";
import { Link } from "react-router-dom";
import { LogoLockup } from "@/components/common/LogoLockup";

/** The empty space above the hero text that the logos start in (rendered by the Hero). */
export const HERO_LOGO_SLOT_ID = "hero-logo-slot";

interface Measure {
  /** Document top of the hero slot, where the logos start. */
  startTop: number;
  /** Viewport top of the top bar's logo, where the logos end (the bar is fixed). */
  endTop: number;
  /** Start size relative to the top bar's logo. */
  scale: number;
}

/**
 * Home page only: one copy of the logo lockup, pinned over the page, that starts large in the hero's
 * logo slot and, as the page scrolls, moves up with it and shrinks until it lands exactly on the top
 * bar's (hidden) logo, where it stays. Scrolling back up reverses it. Tied to scroll position, not a
 * timed animation. The "Tech and Research Team" line fades in as it docks.
 */
export function HomeLogoDock({ anchor, hidden = false }: { anchor: RefObject<HTMLElement | null>; hidden?: boolean }) {
  const [m, setM] = useState<Measure | null>(null);

  useEffect(() => {
    const measure = () => {
      const slot = document.getElementById(HERO_LOGO_SLOT_ID);
      const nav = anchor.current;
      if (!slot || !nav) return;
      const sRect = slot.getBoundingClientRect();
      const nRect = nav.getBoundingClientRect();
      if (!nRect.height || !nRect.width || !sRect.height) return;
      // As big as the slot allows, but never wider than the screen (with a margin).
      const scale = Math.max(1, Math.min(sRect.height / nRect.height, (window.innerWidth - 40) / nRect.width));
      setM({ startTop: sRect.top + window.scrollY, endTop: nRect.top, scale });
    };
    // First measure on the next frame; then again as the hero's page transition, fonts and logos settle.
    const raf = window.requestAnimationFrame(measure);
    const timers = [80, 300, 700, 1400].map((t) => window.setTimeout(measure, t));
    const ro = new ResizeObserver(measure);
    ro.observe(document.body);
    window.addEventListener("resize", measure);
    window.addEventListener("load", measure);
    void document.fonts?.ready.then(measure);
    return () => {
      window.cancelAnimationFrame(raf);
      timers.forEach((t) => window.clearTimeout(t));
      ro.disconnect();
      window.removeEventListener("resize", measure);
      window.removeEventListener("load", measure);
    };
  }, [anchor]);

  const { scrollY } = useScroll();
  // 0 = in the hero, 1 = docked in the top bar.
  const progress = useTransform(scrollY, (y) => {
    if (!m) return 0;
    const travel = m.startTop - m.endTop;
    return travel <= 0 ? 1 : Math.min(1, Math.max(0, y / travel));
  });
  const top = useTransform(scrollY, (y) => (m ? Math.max(m.endTop, m.startTop - y) : 0));
  const scale = useTransform(progress, (p) => (m ? m.scale + (1 - m.scale) * p : 1));
  const captionOpacity = useTransform(progress, [0.6, 1], [0, 1]);

  if (!m) return null;
  return (
    <motion.div
      className="pointer-events-none fixed left-1/2 z-[55] -translate-x-1/2"
      style={{ top, scale, transformOrigin: "50% 0%", visibility: hidden ? "hidden" : "visible" }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
    >
      <Link to="/" aria-label="Kumaraguru Microcosm Tech and Research Team: home" className="pointer-events-auto block rounded-md">
        <LogoLockup captionOpacity={captionOpacity} />
      </Link>
    </motion.div>
  );
}
