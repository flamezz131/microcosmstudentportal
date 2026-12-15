import { motion, type MotionValue } from "motion/react";
import { Logo } from "@/components/common/Logo";
import { cn } from "@/lib/utils";

/**
 * The top bar's logo lockup: Kumaraguru | Microcosm logos with a small spaced "Tech and Research Team"
 * line underneath. Used by the top bar and by the home page's flying copy (HomeLogoDock), so the two
 * are identical and the copy lands exactly on the top bar's logo. `captionOpacity` lets the copy fade
 * the line in as it docks.
 */
export function LogoLockup({ captionOpacity, className }: { captionOpacity?: MotionValue<number>; className?: string }) {
  return (
    <span className={cn("flex flex-col items-center", className)}>
      <Logo tone="light" fluid />
      <motion.span
        aria-hidden
        style={captionOpacity ? { opacity: captionOpacity } : undefined}
        className="mt-1 flex items-center gap-2 font-sans text-[0.55rem] font-semibold tracking-[0.32em] whitespace-nowrap text-white/75 uppercase sm:text-[0.6rem]"
      >
        <span className="h-px w-3 bg-white/35" />
        Tech and Research Team
        <span className="h-px w-3 bg-white/35" />
      </motion.span>
    </span>
  );
}
