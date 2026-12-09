import { motion, type HTMLMotionProps } from "motion/react";
import { cn } from "@/lib/utils";
import { easeOut, fadeUp, inView, stagger } from "@/lib/motion";

/** Fades and slides its content up once it scrolls into view. */
export function Reveal({ delay = 0, ...props }: HTMLMotionProps<"div"> & { delay?: number }) {
  return (
    <motion.div
      initial="hidden"
      whileInView="show"
      viewport={inView}
      variants={{ hidden: { opacity: 0, y: 24 }, show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: easeOut, delay } } }}
      {...props}
    />
  );
}

/** Parent that staggers its <StaggerItem> children as the group enters the viewport. */
export function Stagger({ gap = 0.08, delay = 0, ...props }: HTMLMotionProps<"div"> & { gap?: number; delay?: number }) {
  return <motion.div initial="hidden" whileInView="show" viewport={inView} variants={stagger(gap, delay)} {...props} />;
}

export function StaggerItem(props: HTMLMotionProps<"div">) {
  // min-w-0 lets grid / flex children shrink below their content width (prevents mobile overflow).
  return <motion.div variants={fadeUp} {...props} className={cn("min-w-0", props.className)} />;
}
