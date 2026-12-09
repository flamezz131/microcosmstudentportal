import { motion, useReducedMotion, type Variants } from "motion/react";
import type { ReactNode } from "react";

/** Expo-like in-out curve: slow start, fast middle, soft landing. */
const curtainEase = [0.76, 0, 0.24, 1] as const;

/**
 * Leaving page: a navy panel rises from the bottom and covers the screen.
 * Arriving page: its own panel starts covering and lifts away to the top.
 * Because the layout uses AnimatePresence mode="wait", the two halves join into one wipe.
 */
const exitCurtain: Variants = {
  initial: { scaleY: 0 },
  enter: { scaleY: 0 },
  exit: { scaleY: 1, transition: { duration: 0.38, ease: curtainEase } },
};
const enterCurtain: Variants = {
  initial: { scaleY: 1 },
  enter: { scaleY: 0, transition: { duration: 0.6, ease: curtainEase, delay: 0.05 } },
  exit: { scaleY: 0, transition: { duration: 0 } },
};
const content: Variants = {
  initial: { opacity: 0, y: 24 },
  enter: { opacity: 1, y: 0, transition: { duration: 0.7, ease: [0.16, 1, 0.3, 1], delay: 0.22 } },
  exit: { opacity: 0, y: -12, transition: { duration: 0.3, ease: curtainEase } },
};
/** Reduced motion: a plain, short cross-fade with no movement and no curtain. */
const contentReduced: Variants = {
  initial: { opacity: 0 },
  enter: { opacity: 1, transition: { duration: 0.2 } },
  exit: { opacity: 0, transition: { duration: 0.12 } },
};

/**
 * Wraps each routed page (keyed by pathname in the layout).
 * The outer element has no transform on purpose: a transformed parent would trap
 * the `position: fixed` curtains inside it instead of covering the viewport.
 */
export function PageTransition({ children }: { children: ReactNode }) {
  const reduce = useReducedMotion();
  return (
    <motion.div initial="initial" animate="enter" exit="exit">
      {!reduce && (
        <>
          <motion.div
            aria-hidden
            variants={exitCurtain}
            style={{ originY: 1 }}
            className="pointer-events-none fixed inset-0 z-[70] bg-abyss"
          >
            <span className="absolute inset-x-0 top-0 h-[3px] bg-brand" />
          </motion.div>
          <motion.div
            aria-hidden
            variants={enterCurtain}
            style={{ originY: 0 }}
            className="pointer-events-none fixed inset-0 z-[70] bg-abyss"
          >
            <span className="absolute inset-x-0 bottom-0 h-[3px] bg-brand" />
          </motion.div>
        </>
      )}
      <motion.div variants={reduce ? contentReduced : content}>{children}</motion.div>
    </motion.div>
  );
}
