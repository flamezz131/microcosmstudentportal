import { motion } from "motion/react";
import { easeOut, inView } from "@/lib/motion";
import { cn } from "@/lib/utils";

/**
 * Heading text that rises word by word out of a mask when it scrolls into view.
 * Screen readers get the whole sentence from `aria-label`; the split words are hidden from them.
 */
export function SplitText({ text, className, delay = 0, gap = 0.05 }: { text: string; className?: string; delay?: number; gap?: number }) {
  const words = text.split(" ");
  return (
    <motion.span
      aria-label={text}
      className={cn("inline", className)}
      initial="hidden"
      whileInView="show"
      viewport={inView}
      variants={{ hidden: {}, show: { transition: { staggerChildren: gap, delayChildren: delay } } }}
    >
      {words.map((w, i) => (
        <span key={`${w}-${i}`} aria-hidden className="inline-block overflow-hidden align-bottom pb-[0.12em] -mb-[0.12em]">
          <motion.span className="inline-block" variants={{ hidden: { y: "115%" }, show: { y: 0, transition: { duration: 0.8, ease: easeOut } } }}>
            {w}
            {i < words.length - 1 ? " " : ""}
          </motion.span>
        </span>
      ))}
    </motion.span>
  );
}
