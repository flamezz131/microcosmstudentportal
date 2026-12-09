import { useState } from "react";
import { EventCard } from "@/components/cards/EventCard";
import { EventDetailsModal } from "@/components/cards/EventDetailsModal";
import { ImageReveal } from "@/components/animations/ImageReveal";
import { Reveal, Stagger, StaggerItem } from "@/components/animations/Reveal";
import { SectionHeading } from "@/components/common/SectionHeading";
import { CardGridSkeleton, ErrorState } from "@/components/common/States";
import { ArrowNudge, ButtonLink } from "@/components/ui/button";
import { images } from "@/data/images";
import { useAsync } from "@/hooks/useAsync";
import { contentService } from "@/services/content";
import type { PortalEvent } from "@/types";

/** Upcoming events and opportunities, plus the most recent recruitment drive. */
export function EventsSection() {
  const { status, data, retry } = useAsync(contentService.listEvents, []);
  const [selected, setSelected] = useState<PortalEvent | null>(null);
  const upcoming = data?.filter((e) => e.registration !== "Completed").slice(0, 4) ?? [];

  return (
    <section aria-labelledby="events-title" className="py-24 lg:py-32">
      <div className="container-page">
        <SectionHeading
          eyebrow="Events and opportunities"
          title={<span id="events-title">Learn, compete, present, connect.</span>}
          lead="Hackathons, conferences, workshops and competitions where students test ideas in public."
          align="split"
          action={
            <ButtonLink to="/events" variant="secondary">
              Explore Events <ArrowNudge />
            </ButtonLink>
          }
        />
        <div className="mt-14 grid gap-6 lg:grid-cols-[1fr_2fr]">
          <Reveal className="relative overflow-hidden rounded-card bg-navy shadow-lift">
            <ImageReveal src={images.recruitmentPoster} alt="Microcosm Tech & Research Team recruitment poster: We are recruiting. Learn. Explore. Solve real problems." className="aspect-[4/5]" />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/50 to-transparent p-6 pt-20 text-white">
              <p className="text-xs font-semibold tracking-wider text-glow uppercase">Recent · 12 Oct 2026 · CV Raman Hall</p>
              <p className="mt-1 font-display text-lg font-bold">Tech & Research Team recruitment orientation</p>
            </div>
          </Reveal>
          {status === "loading" && <CardGridSkeleton count={4} className="lg:grid-cols-2" />}
          {status === "error" && <ErrorState onRetry={retry} />}
          {status === "success" && (
            <Stagger className="grid gap-6 sm:grid-cols-2">
              {upcoming.map((e) => (
                <StaggerItem key={e.id}>
                  <EventCard event={e} onOpen={setSelected} />
                </StaggerItem>
              ))}
            </Stagger>
          )}
        </div>
      </div>
      <EventDetailsModal event={selected} onClose={() => setSelected(null)} />
    </section>
  );
}
