import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";
import { useRef, type ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Keeps a photo slightly larger than its frame and slides it slower than the page while you scroll,
 * so it feels like it sits behind the content. With "Reduce motion" on, the photo stays still.
 */
export function Parallax({
  children,
  className,
  shift = 8,
}: {
  children: ReactNode;
  className?: string;
  shift?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], [`-${shift}%`, `${shift}%`]);
  return (
    <div ref={ref} className={cn("relative overflow-hidden", className)}>
      <motion.div
        className="size-full"
        style={reduce ? undefined : { y, scale: 1 + (shift * 2.2) / 100 }}
      >
        {children}
      </motion.div>
    </div>
  );
}
