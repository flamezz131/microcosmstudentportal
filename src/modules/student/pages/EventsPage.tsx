import { useState } from "react";
import { PortalPage } from "@/components/portal/PortalPage";
import { Select } from "@/components/ui/input";
import { todayISO } from "../services/dates";
import { EventCard } from "../components/EventCard";
import { registrationLabel } from "../components/labels";
import { EmptyBlock, Query } from "../components/States";
import { useStudentData } from "../hooks/useStudentData";
import {
  eventCategories,
  type EventCategory,
  type RegistrationStatus,
} from "../types";

/** /student/events */
export default function EventsPage() {
  const state = useStudentData((api) => api.listEvents());
  const [category, setCategory] = useState<EventCategory | "all">("all");
  const [mine, setMine] = useState<RegistrationStatus | "all" | "none">("all");
  const [when, setWhen] = useState<"upcoming" | "past">("upcoming");

  return (
    <PortalPage
      title="Events"
      subtitle="Competitions, hackathons, workshops and team meetings. Show interest, register and share proof of taking part."
    >
      <Query state={state} label="Loading events">
        {(events) => {
          const today = todayISO();
          const shown = events
            .filter((e) =>
              when === "upcoming" ? e.startDate >= today : e.startDate < today,
            )
            .filter((e) => category === "all" || e.category === category)
            .filter(
              (e) =>
                mine === "all" ||
                (mine === "none" ? e.myStatus === null : e.myStatus === mine),
            );
          return (
            <>
              <div className="grid gap-3 sm:grid-cols-3">
                <Select
                  aria-label="When"
                  value={when}
                  onChange={(e) =>
                    setWhen(e.target.value as "upcoming" | "past")
                  }
                >
                  <option value="upcoming">Upcoming</option>
                  <option value="past">Past</option>
                </Select>
                <Select
                  aria-label="Category"
                  value={category}
                  onChange={(e) =>
                    setCategory(e.target.value as EventCategory | "all")
                  }
                >
                  <option value="all">All categories</option>
                  {eventCategories.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </Select>
                <Select
                  aria-label="My status"
                  value={mine}
                  onChange={(e) =>
                    setMine(
                      e.target.value as RegistrationStatus | "all" | "none",
                    )
                  }
                >
                  <option value="all">Any status</option>
                  <option value="none">Not responded</option>
                  {(Object.keys(registrationLabel) as RegistrationStatus[]).map(
                    (s) => (
                      <option key={s} value={s}>
                        {registrationLabel[s]}
                      </option>
                    ),
                  )}
                </Select>
              </div>
              <div className="mt-6">
                {shown.length === 0 ? (
                  <EmptyBlock
                    title="No events match"
                    text="Try another filter."
                  />
                ) : (
                  <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {shown.map((e) => (
                      <EventCard key={e.id} event={e} />
                    ))}
                  </div>
                )}
              </div>
            </>
          );
        }}
      </Query>
    </PortalPage>
  );
}
