import { motion } from "motion/react";
import { easeOut } from "@/lib/motion";
import { cn } from "@/lib/utils";

/** Thin bar that fills to `value` percent. Announces the value to screen readers. */
export function ProgressBar({
  value,
  label,
  className,
  tone = "ocean",
}: {
  value: number;
  label: string;
  className?: string;
  tone?: "ocean" | "gold";
}) {
  const v = Math.min(100, Math.max(0, Math.round(value)));
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={v}
      className={cn(
        "h-2 w-full overflow-hidden rounded-full bg-frost",
        className,
      )}
    >
      <motion.div
        className={cn(
          "h-full rounded-full",
          tone === "gold" ? "bg-gold" : "bg-ocean",
        )}
        initial={{ width: 0 }}
        animate={{ width: `${v}%` }}
        transition={{ duration: 0.7, ease: easeOut }}
      />
    </div>
  );
}
