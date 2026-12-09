import { MetricCard } from "@/components/cards/MetricCard";
import { Stagger, StaggerItem } from "@/components/animations/Reveal";
import { useAsync } from "@/hooks/useAsync";
import { contentService } from "@/services/content";

/** Horizontal metrics band with counters that animate when scrolled into view. */
export function ImpactGlance() {
  const { status, data } = useAsync(contentService.listMetrics, []);
  return (
    <section id="impact" aria-labelledby="impact-title" className="relative bg-abyss pb-20 text-white">
      <div className="container-page">
        <div className="flex flex-col gap-3 border-t border-white/10 pt-14 md:flex-row md:items-end md:justify-between">
          <h2 id="impact-title" className="text-sm font-semibold tracking-[0.16em] text-glow uppercase">
            Impact at a glance
          </h2>
          <p className="max-w-md text-xs text-white/45">Figures marked “Illustrative” are placeholders until the organization confirms them.</p>
        </div>
        {status === "success" ? (
          <Stagger className="mt-10 grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-3 lg:grid-cols-5 lg:divide-x lg:divide-white/10" gap={0.1}>
            {data.map((m) => (
              <StaggerItem key={m.key} className="lg:px-6 lg:first:pl-0">
                <MetricCard metric={m} />
              </StaggerItem>
            ))}
          </Stagger>
        ) : (
          <div className="mt-10 grid grid-cols-2 gap-6 md:grid-cols-3 lg:grid-cols-5" role="status" aria-label="Loading figures">
            {Array.from({ length: 5 }, (_, i) => (
              <div key={i} className="h-28 animate-pulse rounded-card bg-white/5" />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
