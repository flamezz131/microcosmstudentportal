import { cva, type VariantProps } from "class-variance-authority";
import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export const badgeVariants = cva("inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium whitespace-nowrap", {
  variants: {
    tone: {
      green: "bg-frost text-ocean",
      outline: "border border-line bg-white text-ink",
      light: "border border-white/25 bg-white/10 text-white backdrop-blur-sm",
      amber: "bg-amber/12 text-amber",
      dark: "bg-navy text-white",
    },
  },
  defaultVariants: { tone: "green" },
});

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement>, VariantProps<typeof badgeVariants> {}

export function Badge({ className, tone, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ tone }), className)} {...props} />;
}

/** Label shown on every piece of demonstration (non-verified) content. */
export function DemoBadge({ light = false, className }: { light?: boolean; className?: string }) {
  return (
    <span
      title="Demonstration content: replace with verified organizational information"
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[0.65rem] font-semibold tracking-wider uppercase",
        light ? "bg-black/30 text-white/90 backdrop-blur-sm" : "bg-amber/10 text-amber",
        className,
      )}
    >
      Demo
    </span>
  );
}
