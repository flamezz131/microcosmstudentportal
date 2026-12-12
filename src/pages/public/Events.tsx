import { useState } from "react";
import { EventCard } from "@/components/cards/EventCard";
import { EventDetailsModal } from "@/components/cards/EventDetailsModal";
import { ImageReveal } from "@/components/animations/ImageReveal";
import { Reveal, Stagger, StaggerItem } from "@/components/animations/Reveal";
import { PageHeader } from "@/components/common/PageHeader";
import { CardGridSkeleton, EmptyState, ErrorState } from "@/components/common/States";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { images } from "@/data/images";
import { useAsync } from "@/hooks/useAsync";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { cn, formatDate } from "@/lib/utils";
import { contentService } from "@/services/content";
import type { EventType, PortalEvent } from "@/types";

const types: ("All" | EventType)[] = ["All", "Hackathon", "Conference", "Workshop", "Competition", "Orientation"];

export default function Events() {
  useDocumentTitle("Events");
  const { status, data, retry } = useAsync(contentService.listEvents, []);
  const [type, setType] = useState<(typeof types)[number]>("All");
  const [selected, setSelected] = useState<PortalEvent | null>(null);
  const upcoming = (data ?? []).filter((e) => e.registration !== "Completed" && (type === "All" || e.type === type));
  const past = (data ?? []).filter((e) => e.registration === "Completed");

  return (
    <>
      <PageHeader
        eyebrow="Results · Events and competitions"
        title="Learn, compete, present, connect."
        lead="Hackathons, conferences, workshops and competitions for students and mentors."
        crumbs={[{ label: "Home", to: "/" }, { label: "Results", to: "/achievements" }, { label: "Events" }]}
        image={images.hackathon}
      />
      <section className="py-16 lg:py-24">
        <div className="container-page">
          <h2 className="text-[clamp(1.6rem,3vw,2.2rem)] font-bold">Upcoming</h2>
          <div role="group" aria-label="Filter events by type" className="mt-6 flex flex-wrap gap-2">
            {types.map((t) => (
              <button key={t} onClick={() => setType(t)} aria-pressed={type === t} className={cn("rounded-full border px-4 py-2 text-sm font-medium transition-colors", type === t ? "border-ocean bg-ocean text-white" : "border-line bg-white hover:border-glow")}>
                {t}
              </button>
            ))}
          </div>
          <div className="mt-8">
            {status === "loading" && <CardGridSkeleton count={4} />}
            {status === "error" && <ErrorState onRetry={retry} />}
            {status === "success" &&
              (upcoming.length ? (
                <Stagger key={type} className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                  {upcoming.map((e) => (
                    <StaggerItem key={e.id}>
                      <EventCard event={e} onOpen={setSelected} />
                    </StaggerItem>
                  ))}
                </Stagger>
              ) : (
                <EmptyState title="No upcoming events of this type" text="Check back soon, or choose another type." />
              ))}
          </div>
        </div>
      </section>

      {past.length > 0 && (
        <section className="bg-white py-16 lg:py-24">
          <div className="container-page">
            <h2 className="text-[clamp(1.6rem,3vw,2.2rem)] font-bold">Recent</h2>
            {past.map((e) => (
              <article key={e.id} className="mt-8 grid items-center gap-10 overflow-hidden rounded-card border border-line bg-cloud lg:grid-cols-[0.8fr_1.2fr]">
                <ImageReveal src={images.recruitmentPoster} alt="Microcosm Tech & Research Team recruitment poster" className="aspect-[4/5] max-h-[34rem]" />
                <Reveal className="p-8 lg:p-12">
                  <div className="flex flex-wrap gap-2">
                    <Badge tone="dark">{e.type}</Badge>
                    <Badge tone="outline">{formatDate(e.date)} · {e.time}</Badge>
                  </div>
                  <h3 className="mt-5 text-[clamp(1.6rem,2.8vw,2.3rem)] leading-tight font-bold">{e.title}</h3>
                  <p className="mt-4 leading-relaxed text-muted">{e.summary}</p>
                  <p className="mt-4 text-sm font-medium">Venue: {e.venue}</p>
                  <Button variant="secondary" className="mt-8" onClick={() => setSelected(e)}>
                    Event details
                  </Button>
                </Reveal>
              </article>
            ))}
          </div>
        </section>
      )}
      <EventDetailsModal event={selected} onClose={() => setSelected(null)} />
    </>
  );
}
