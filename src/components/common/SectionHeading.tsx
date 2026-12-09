import { motion } from "motion/react";
import type { ReactNode } from "react";
import { Reveal } from "@/components/animations/Reveal";
import { easeOut } from "@/lib/motion";
import { cn } from "@/lib/utils";

/** Eyebrow + heading + optional lead paragraph, used at the top of every section. */
export function SectionHeading({
  eyebrow,
  title,
  lead,
  align = "left",
  tone = "dark",
  action,
  className,
}: {
  eyebrow: string;
  title: ReactNode;
  lead?: ReactNode;
  align?: "left" | "center" | "split";
  tone?: "dark" | "light";
  action?: ReactNode;
  className?: string;
}) {
  const light = tone === "light";
  const eyebrowEl = (
    <span className={cn("eyebrow", light ? "text-glow" : "text-ocean")}>
      <span className={cn("h-px w-6", light ? "bg-glow" : "bg-ocean")} aria-hidden />
      {eyebrow}
    </span>
  );
  // Mask reveal: the title rises from behind the bottom edge of its own box when scrolled into view.
  const titleEl = (
    <h2 className={cn("mt-4 overflow-hidden pb-[0.12em] text-[clamp(2rem,4.2vw,3.4rem)] leading-[1.04] font-bold", light ? "text-white" : "text-ink")}>
      <motion.span className="block" initial={{ y: "105%" }} whileInView={{ y: 0 }} viewport={{ once: true, margin: "0px 0px -8% 0px" }} transition={{ duration: 0.9, ease: easeOut, delay: 0.08 }}>
        {title}
      </motion.span>
    </h2>
  );
  const leadEl = lead && <p className={cn("text-[1.05rem] leading-relaxed", light ? "text-white/72" : "text-muted")}>{lead}</p>;

  if (align === "split") {
    return (
      <Reveal className={cn("grid items-end gap-6 lg:grid-cols-[1.25fr_1fr] lg:gap-16", className)}>
        <div>
          {eyebrowEl}
          {titleEl}
        </div>
        <div className="space-y-5">
          {leadEl}
          {action}
        </div>
      </Reveal>
    );
  }
  return (
    <Reveal className={cn(align === "center" && "mx-auto max-w-3xl text-center", className)}>
      {eyebrowEl}
      {titleEl}
      {leadEl && <div className={cn("mt-5 max-w-2xl", align === "center" && "mx-auto")}>{leadEl}</div>}
      {action && <div className="mt-7">{action}</div>}
    </Reveal>
  );
}
