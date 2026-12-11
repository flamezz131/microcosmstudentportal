import type { Transition, Variants } from "motion/react";

/** Shared motion language: one easing curve and a few durations used everywhere. */
export const easeOut: Transition["ease"] = [0.16, 1, 0.3, 1];

export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: easeOut } },
};

export const fadeIn: Variants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { duration: 0.6, ease: easeOut } },
};

export const stagger = (gap = 0.08, delay = 0): Variants => ({
  hidden: {},
  show: { transition: { staggerChildren: gap, delayChildren: delay } },
});

/** Viewport settings for scroll reveals: animate once, slightly before fully in view. */
export const inView = { once: true, margin: "0px 0px -12% 0px" } as const;

/** Directions a block can arrive from. Used by <Reveal from="..."> and <StaggerItem from="...">. */
export type RevealFrom = "up" | "down" | "left" | "right" | "scale" | "blur";

const hiddenFor: Record<RevealFrom, Record<string, string | number>> = {
  up: { opacity: 0, y: 44 },
  down: { opacity: 0, y: -44 },
  left: { opacity: 0, x: -72 },
  right: { opacity: 0, x: 72 },
  scale: { opacity: 0, scale: 0.85 },
  blur: { opacity: 0, y: 16, filter: "blur(12px)" },
};

/** Hidden and shown states for a reveal that arrives from the given direction. */
export const revealVariants = (from: RevealFrom = "up", duration = 0.8, delay = 0): Variants => ({
  hidden: hiddenFor[from],
  show: { opacity: 1, x: 0, y: 0, scale: 1, filter: "blur(0px)", transition: { duration, ease: easeOut, delay } },
});
