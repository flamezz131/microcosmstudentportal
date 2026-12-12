import { CalendarDays, ExternalLink, MapPin, Plus, Users } from "lucide-react";
import { useState } from "react";
import { portal } from "@portal/config";
import { useMe } from "@/portals/me";
import { PortalPage } from "@/components/portal/PortalPage";
import { Button, ButtonLink } from "@/components/ui/button";
import { Field, Input, Select, Textarea } from "@/components/ui/input";
import { EmptyBlock, Query } from "@/modules/student/components/States";
import { daysFromToday, dueLabel, todayISO } from "@/modules/student/services/dates";
import { formatDate } from "@/lib/utils";
import { save, useData } from "../api";
import { FormDialog, FormError } from "../components/FormDialog";
import { orNull, text } from "../components/formData";
import { Pill, Prose, Segmented } from "../components/ui";
import { useAction } from "../components/useAction";
import type { EventCategory, EventRow, ProjectRow } from "../types";

const categories: EventCategory[] = ["Hackathon", "External competition", "Conference", "Workshop", "Project opportunity", "Microcosm event", "Meeting or review"];
const statusText = { interested: "Interested", registered: "Applied", attended: "Attended", evidence_submitted: "Attended, proof sent" };

/** Admins write an event and choose who it is for. Everyone chosen gets a notification. */
function EventDialog({ row, onClose }: { row?: EventRow; onClose: () => void }) {
  const projects = (useData<ProjectRow[]>("/projects").data ?? []).filter((p) => p.status === "Active" || p.status === "Planning" || row?.projects.some((x) => x.id === p.id));
  const [everyone, setEveryone] = useState(!row || row.projects.length === 0);
  return (
    <FormDialog
      title={row ? "Edit event" : "New event"}
      description={row ? "People are told when the date, place or last day to apply changes." : "Everyone it is for gets a notification straight away."}
      submitLabel={row ? "Save event" : "Publish event"}
      done={row ? "Event saved" : "Event published"}
      onClose={onClose}
      onSubmit={async (f) => {
        const projectIds = everyone ? [] : f.getAll("projects").map(String);
        if (!everyone && projectIds.length === 0) throw new Error("Choose at least one team");
        await save(row ? "PUT" : "POST", `/events${row ? `/${row.id}` : ""}`, {
          ...Object.fromEntries(["title", "category", "description", "startDate", "mode", "location", "organizer", "eligibility", "link"].map((k) => [k, text(f, k)])),
          endDate: orNull(f, "endDate"),
          registrationDeadline: orNull(f, "registrationDeadline"),
          projectIds,
        });
      }}
    >
      <Field id="e-title" label="Event">
        <Input id="e-title" name="title" required minLength={3} maxLength={200} defaultValue={row?.title} />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="e-cat" label="Type">
          <Select id="e-cat" name="category" defaultValue={row?.category}>
            {categories.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </Select>
        </Field>
        <Field id="e-mode" label="Format">
          <Select id="e-mode" name="mode" defaultValue={row?.mode}>
            <option>On campus</option>
            <option>Online</option>
            <option>Hybrid</option>
          </Select>
        </Field>
        <Field id="e-start" label="Start date">
          <Input id="e-start" name="startDate" type="date" required defaultValue={row?.startDate ?? daysFromToday(14)} />
        </Field>
        <Field id="e-end" label="End date">
          <Input id="e-end" name="endDate" type="date" defaultValue={row?.endDate ?? ""} />
        </Field>
        <Field id="e-last" label="Last day to apply">
          <Input id="e-last" name="registrationDeadline" type="date" defaultValue={row?.registrationDeadline ?? ""} />
        </Field>
        <Field id="e-loc" label="Place">
          <Input id="e-loc" name="location" required minLength={2} maxLength={200} defaultValue={row?.location} />
        </Field>
      </div>
      <Field id="e-link" label="Link to apply" hint="Optional. The official form or website">
        <Input id="e-link" name="link" type="url" placeholder="https://" defaultValue={row?.link ?? ""} />
      </Field>
      <Field id="e-desc" label="Details">
        <Textarea id="e-desc" name="description" className="min-h-24" maxLength={4000} defaultValue={row?.description} />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="e-org" label="Organizer">
          <Input id="e-org" name="organizer" required minLength={2} maxLength={160} defaultValue={row?.organizer ?? "Kumaraguru Microcosm"} />
        </Field>
        <Field id="e-who" label="Who can apply">
          <Input id="e-who" name="eligibility" maxLength={200} placeholder="For example teams of 2 to 4" defaultValue={row?.eligibility} />
        </Field>
      </div>
      <fieldset>
        <legend className="text-sm font-medium">Who is it for?</legend>
        <div className="mt-2 flex gap-5 text-sm">
          <label className="flex items-center gap-2">
            <input type="radio" name="audience" checked={everyone} onChange={() => setEveryone(true)} className="accent-[var(--color-ocean)]" /> Everyone
          </label>
          <label className="flex items-center gap-2">
            <input type="radio" name="audience" checked={!everyone} onChange={() => setEveryone(false)} className="accent-[var(--color-ocean)]" /> Chosen teams
          </label>
        </div>
        {!everyone && (
          <div className="mt-3 max-h-52 space-y-1.5 overflow-y-auto">
            {projects.map((p) => (
              <label key={p.id} className="flex items-start gap-2.5 rounded-control border border-line px-3 py-2 text-sm">
                <input type="checkbox" name="projects" value={p.id} defaultChecked={row?.projects.some((x) => x.id === p.id)} className="mt-0.5 size-4 accent-[var(--color-ocean)]" /> {p.title}
              </label>
            ))}
          </div>
        )}
      </fieldset>
    </FormDialog>
  );
}

function EventCard({ e }: { e: EventRow }) {
  const { busy, error, run } = useAction();
  const [dialog, setDialog] = useState<"edit" | "delete" | null>(null);
  const today = todayISO();
  const closed = !!e.registrationDeadline && e.registrationDeadline < today;
  const answer = (status: "interested" | "registered", done: string) => void run(() => save("POST", `/student/events/${e.id}/register`, { status }), done);
  const applied = e.responses.filter((r) => r.status !== "interested");
  const interested = e.responses.filter((r) => r.status === "interested");
  return (
    <li className="rounded-card border border-line bg-white p-5 shadow-soft">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-lg leading-snug font-bold">{e.title}</h2>
          <p className="text-sm text-muted">
            {e.category} · {e.organizer}
          </p>
        </div>
        {e.myStatus ? <Pill tone={e.myStatus === "interested" ? "info" : "done"}>{statusText[e.myStatus]}</Pill> : e.startDate >= today && e.registrationDeadline && <Pill tone={closed ? "neutral" : "warn"}>{closed ? "Applications closed" : dueLabel(e.registrationDeadline).replace("Due", "Apply")}</Pill>}
      </div>
      <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm">
        <li className="flex items-center gap-2">
          <CalendarDays className="size-4 text-ocean" aria-hidden /> {formatDate(e.startDate)}
          {e.endDate && e.endDate !== e.startDate && ` to ${formatDate(e.endDate)}`}
        </li>
        <li className="flex items-center gap-2">
          <MapPin className="size-4 text-ocean" aria-hidden /> {e.mode === "On campus" ? e.location : `${e.mode}, ${e.location}`}
        </li>
        <li className="flex items-center gap-2">
          <Users className="size-4 text-ocean" aria-hidden /> {e.projects.length ? `For ${e.projects.map((p) => p.title).join(", ")}` : "For everyone"}
        </li>
      </ul>
      {e.description && <Prose className="mt-4">{e.description}</Prose>}
      {(e.eligibility || e.registrationDeadline) && <p className="mt-3 text-sm text-muted">{[e.eligibility && `Who can apply: ${e.eligibility}.`, e.registrationDeadline && `Last day to apply: ${formatDate(e.registrationDeadline)}.`].filter(Boolean).join(" ")}</p>}
      <div className="mt-4 flex flex-wrap items-center gap-2">
        {e.link && (
          <a href={e.link} target="_blank" rel="noreferrer noopener" className="inline-flex h-9 items-center gap-2 rounded-control border border-line bg-white px-3.5 text-sm font-medium hover:border-ocean hover:text-ocean">
            Open application page <ExternalLink className="size-4" aria-hidden />
          </a>
        )}
        {e.canRespond && !closed && e.myStatus !== "registered" && (
          <Button size="sm" disabled={busy} onClick={() => answer("registered", "Marked as applied")}>
            I have applied
          </Button>
        )}
        {e.canRespond && !e.myStatus && (
          <Button size="sm" variant="secondary" disabled={busy} onClick={() => answer("interested", "Marked as interested")}>
            I am interested
          </Button>
        )}
        {portal.id === "student" && e.myStatus && e.myStatus !== "interested" && e.startDate <= today && (
          <ButtonLink size="sm" variant="secondary" to={`/student/events/${e.id}`}>
            Attendance and proof
          </ButtonLink>
        )}
        {e.canEdit && (
          <>
            <Button size="sm" variant="secondary" onClick={() => setDialog("edit")}>
              Edit
            </Button>
            <Button size="sm" variant="ghost" onClick={() => setDialog("delete")}>
              Delete
            </Button>
          </>
        )}
      </div>
      <FormError error={error} />
      {e.responses.length > 0 && (
        <dl className="mt-4 space-y-1.5 border-t border-line pt-3 text-sm">
          {[["Applied", applied] as const, ["Interested", interested] as const].map(
            ([k, people]) =>
              people.length > 0 && (
                <div key={k} className="flex gap-2">
                  <dt className="shrink-0 font-semibold">
                    {k} ({people.length})
                  </dt>
                  <dd className="text-muted">{people.map((r) => r.name).join(", ")}</dd>
                </div>
              ),
          )}
        </dl>
      )}
      {dialog === "edit" && <EventDialog row={e} onClose={() => setDialog(null)} />}
      {dialog === "delete" && (
        <FormDialog title="Delete this event?" description={`“${e.title}” and its responses will be deleted. If it has not happened yet, everyone is told it is cancelled.`} submitLabel="Delete event" danger done="Event deleted" onClose={() => setDialog(null)} onSubmit={() => save("DELETE", `/events/${e.id}`)} />
      )}
    </li>
  );
}

/** Upcoming opportunities from the admin. Checks for news every 15 seconds, so a new event shows up by itself. */
export default function EventsPage() {
  const me = useMe();
  const admin = me.role === "admin";
  const state = useData<EventRow[]>("/events", { pollMs: 15_000 });
  const [when, setWhen] = useState<"coming" | "past">("coming");
  const [adding, setAdding] = useState(false);
  const today = todayISO();
  return (
    <PortalPage
      title="Events"
      subtitle={admin ? "Announce hackathons, competitions and other opportunities to a team or to everyone." : "Hackathons, competitions and other opportunities for you and your teams."}
      actions={
        admin && (
          <Button onClick={() => setAdding(true)}>
            <Plus aria-hidden /> New event
          </Button>
        )
      }
    >
      <div className="mb-5">
        <Segmented label="Show events" value={when} options={[{ value: "coming", label: "Coming up" }, { value: "past", label: "Past" }]} onChange={setWhen} />
      </div>
      <Query state={state} label="Loading events">
        {(all) => {
          const coming = all.filter((e) => (e.endDate ?? e.startDate) >= today);
          const shown = when === "coming" ? coming : all.filter((e) => !coming.includes(e)).reverse();
          return shown.length === 0 ? (
            <EmptyBlock title={when === "coming" ? "No events coming up" : "No past events"} text={when === "coming" ? (admin ? "Publish the first one. The teams you choose are told straight away." : "New events appear here as soon as the admin publishes them.") : undefined} />
          ) : (
            <ul className="space-y-4">
              {shown.map((e) => (
                <EventCard key={e.id} e={e} />
              ))}
            </ul>
          );
        }}
      </Query>
      {adding && <EventDialog onClose={() => setAdding(false)} />}
    </PortalPage>
  );
}
