import { CountUp } from "@/components/animations/CountUp";
import { cn } from "@/lib/utils";
import type { Metric } from "@/types";

/** One figure in the Impact-at-a-glance band; animated counter + label. */
export function MetricCard({ metric, className }: { metric: Metric; className?: string }) {
  return (
    <div className={cn("relative py-2", className)}>
      <p className="font-display text-[clamp(2.6rem,5vw,3.8rem)] leading-none font-bold tracking-[-0.04em] text-white">
        <CountUp value={metric.value} suffix={metric.suffix} />
      </p>
      <p className="mt-3 flex items-center gap-2 text-sm font-semibold text-white">
        {metric.label}
        {metric.isDemo && (
          <span className="rounded-full bg-white/10 px-1.5 py-0.5 text-[0.6rem] font-semibold tracking-wider text-glow uppercase" title="Illustrative value: replace with a verified figure">
            Illustrative
          </span>
        )}
      </p>
      <p className="mt-1 text-[0.8rem] leading-snug text-white/55">{metric.description}</p>
    </div>
  );
}
