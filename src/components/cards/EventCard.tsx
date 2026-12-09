import { motion } from "motion/react";
import { CalendarClock, MapPin } from "lucide-react";
import { Badge, DemoBadge } from "@/components/ui/badge";
import { cn, dateParts } from "@/lib/utils";
import type { PortalEvent } from "@/types";

const regTone: Record<PortalEvent["registration"], "green" | "amber" | "outline"> = {
  Open: "green",
  "Opening soon": "amber",
  Closed: "outline",
  Completed: "outline",
};

/** Event card with a calendar date block. `onOpen` shows the details modal. */
export function EventCard({ event, onOpen, className }: { event: PortalEvent; onOpen: (e: PortalEvent) => void; className?: string }) {
  const parts = dateParts(event.date);
  return (
    <motion.article whileHover={{ y: -5 }} transition={{ type: "spring", stiffness: 300, damping: 24 }} className={cn("spotlight group flex h-full flex-col rounded-card border border-line bg-white p-6 shadow-soft transition-shadow hover:shadow-lift", className)}>
      <div className="flex items-start justify-between gap-4">
        <div className="flex w-[4.5rem] flex-col items-center rounded-[10px] border border-line bg-cloud py-2.5 text-center transition-colors group-hover:border-glow group-hover:bg-frost">
          {parts ? (
            <>
              <span className="text-[0.65rem] font-bold tracking-widest text-ocean">{parts.month}</span>
              <span className="font-display text-2xl leading-tight font-bold">{parts.day}</span>
              <span className="text-[0.65rem] text-muted">{parts.year}</span>
            </>
          ) : (
            <span className="px-1 text-[0.65rem] leading-tight font-semibold text-muted">DATE TBA</span>
          )}
        </div>
        <div className="flex flex-wrap justify-end gap-2">
          {event.isDemo && <DemoBadge />}
          <Badge tone="outline">{event.type}</Badge>
        </div>
      </div>
      <h3 className="mt-5 text-lg leading-snug font-bold">{event.title}</h3>
      <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted">{event.summary}</p>
      <div className="mt-4 space-y-1.5 text-sm text-muted">
        <p className="flex items-center gap-2">
          <MapPin className="size-4 text-aqua" aria-hidden /> {event.venue}
        </p>
        {event.time && (
          <p className="flex items-center gap-2">
            <CalendarClock className="size-4 text-aqua" aria-hidden /> {event.time}
          </p>
        )}
      </div>
      <div className="mt-auto flex items-center justify-between gap-3 pt-6">
        <Badge tone={regTone[event.registration]}>{event.registration}</Badge>
        <button onClick={() => onOpen(event)} aria-label={`View details: ${event.title}`} className="text-sm font-semibold text-ocean underline-offset-4 hover:underline">
          View details
        </button>
      </div>
    </motion.article>
  );
}
