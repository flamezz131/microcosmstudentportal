import { CalendarDays, MapPin } from "lucide-react";
import { Link } from "react-router-dom";
import { formatDate } from "@/lib/utils";
import type { StudentEvent } from "../types";
import { registrationLabel } from "./labels";

export function EventCard({ event }: { event: StudentEvent }) {
  return (
    <Link
      to={`/student/events/${event.id}`}
      className="block rounded-card border border-line bg-white p-4 shadow-soft transition hover:-translate-y-0.5 hover:border-gold/60"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[0.7rem] font-semibold tracking-wider text-amber uppercase">
            {event.category}
          </p>
          <h3 className="mt-1 text-sm leading-snug font-semibold">
            {event.title}
          </h3>
        </div>
        {event.myStatus && (
          <span className="shrink-0 rounded-full bg-ocean/15 px-2.5 py-1 text-xs font-semibold text-ocean">
            {registrationLabel[event.myStatus]}
          </span>
        )}
      </div>
      <p className="mt-3 flex items-center gap-2 text-xs text-muted">
        <CalendarDays className="size-3.5" aria-hidden />{" "}
        {formatDate(event.startDate)}
        <MapPin className="ml-2 size-3.5" aria-hidden />{" "}
        <span className="truncate">{event.mode}</span>
      </p>
    </Link>
  );
}
