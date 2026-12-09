import { CalendarDays, Clock, MapPin, Users } from "lucide-react";
import { Modal } from "@/components/common/Modal";
import { Badge, DemoBadge } from "@/components/ui/badge";
import { Button, ButtonLink } from "@/components/ui/button";
import { formatDate } from "@/lib/utils";
import type { PortalEvent } from "@/types";

/** Details dialog for an event card. Registration is not wired to a backend yet, so the CTA leads to Get Involved. */
export function EventDetailsModal({ event, onClose }: { event: PortalEvent | null; onClose: () => void }) {
  return (
    <Modal open={!!event} onClose={onClose} title={event?.title ?? ""} description={event?.summary}>
      {event && (
        <div>
          <div className="flex flex-wrap gap-2">
            <Badge tone="outline">{event.type}</Badge>
            <Badge tone={event.registration === "Open" ? "green" : "amber"}>Registration: {event.registration}</Badge>
            {event.isDemo && <DemoBadge />}
          </div>
          <dl className="mt-6 space-y-3 text-sm">
            {[
              [CalendarDays, "Date", formatDate(event.date)],
              [Clock, "Time", event.time ?? "To be announced"],
              [MapPin, "Venue", event.venue],
              [Users, "Eligibility", event.eligibility],
            ].map(([Icon, label, value]) => {
              const I = Icon as typeof CalendarDays;
              return (
                <div key={label as string} className="flex gap-3">
                  <I className="mt-0.5 size-4 shrink-0 text-aqua" aria-hidden />
                  <dt className="w-24 shrink-0 text-muted">{label as string}</dt>
                  <dd className="font-medium">{value as string}</dd>
                </div>
              );
            })}
          </dl>
          {event.isDemo && <p className="mt-6 rounded-[10px] bg-amber/8 p-3 text-xs text-amber">Demonstration listing: dates and details will be confirmed by the organization.</p>}
          <div className="mt-8 flex flex-wrap justify-end gap-3">
            <Button variant="secondary" onClick={onClose}>
              Close
            </Button>
            {event.registration !== "Completed" && <ButtonLink to="/get-involved">Register interest</ButtonLink>}
          </div>
        </div>
      )}
    </Modal>
  );
}
