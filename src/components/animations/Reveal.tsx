import { motion, type HTMLMotionProps } from "motion/react";
import { cn } from "@/lib/utils";
import { inView, revealVariants, stagger, type RevealFrom } from "@/lib/motion";

/** Fades in and slides (or scales, or un-blurs) its content once it scrolls into view. Default: slides up. */
export function Reveal({ delay = 0, from = "up", ...props }: HTMLMotionProps<"div"> & { delay?: number; from?: RevealFrom }) {
  return <motion.div initial="hidden" whileInView="show" viewport={inView} variants={revealVariants(from, 0.8, delay)} {...props} />;
}

/** Parent that staggers its <StaggerItem> children as the group enters the viewport. */
export function Stagger({ gap = 0.08, delay = 0, ...props }: HTMLMotionProps<"div"> & { gap?: number; delay?: number }) {
  return <motion.div initial="hidden" whileInView="show" viewport={inView} variants={stagger(gap, delay)} {...props} />;
}

export function StaggerItem({ from = "up", ...props }: HTMLMotionProps<"div"> & { from?: RevealFrom }) {
  // min-w-0 lets grid / flex children shrink below their content width (prevents mobile overflow).
  return <motion.div variants={revealVariants(from, 0.7)} {...props} className={cn("min-w-0", props.className)} />;
}
