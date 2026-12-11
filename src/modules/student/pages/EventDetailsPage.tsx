import { useState, type FormEvent } from "react";
import { useParams } from "react-router-dom";
import { PortalPage } from "@/components/portal/PortalPage";
import { Button } from "@/components/ui/button";
import { Field, Textarea } from "@/components/ui/input";
import { useToast } from "@/context/ToastContext";
import { cn, formatDate } from "@/lib/utils";
import { BackLink } from "../components/BackLink";
import { registrationLabel } from "../components/labels";
import { errorMessage, parseLinks } from "../components/forms";
import { Panel } from "../components/Panel";
import { Query } from "../components/States";
import { useStudentData } from "../hooks/useStudentData";
import { studentApi } from "../services";
import { todayISO } from "../services/dates";
import type { RegistrationStatus, StudentEvent } from "../types";

const steps: RegistrationStatus[] = [
  "interested",
  "registered",
  "attended",
  "evidence_submitted",
];

function Actions({ event }: { event: StudentEvent }) {
  const { toast } = useToast();
  const [error, setError] = useState<string | null>(null);
  const [links, setLinks] = useState("");
  const today = todayISO();
  const started = event.startDate <= today;
  const closed =
    !!event.registrationDeadline && event.registrationDeadline < today;

  const respond = async (status: RegistrationStatus, evidence?: string[]) => {
    setError(null);
    try {
      await studentApi.respondToEvent(event.id, status, evidence);
      toast({ title: registrationLabel[status] });
      setLinks("");
    } catch (e) {
      setError(errorMessage(e));
    }
  };
  const sendEvidence = (e: FormEvent) => {
    e.preventDefault();
    void respond("evidence_submitted", parseLinks(links));
  };

  const s = event.myStatus;
  return (
    <Panel title="Your part">
      <ol className="mb-5 flex flex-wrap gap-2" aria-label="Your steps">
        {steps.map((st) => {
          const done = s !== null && steps.indexOf(st) <= steps.indexOf(s);
          return (
            <li
              key={st}
              className={cn(
                "rounded-full px-3 py-1 text-xs font-semibold",
                done ? "bg-ocean text-white" : "bg-frost text-muted",
              )}
            >
              {registrationLabel[st]}
            </li>
          );
        })}
      </ol>
      <div className="flex flex-wrap gap-2">
        {(s === null || s === "interested") && !started && (
          <>
            {s === null && (
              <Button
                type="button"
                variant="secondary"
                onClick={() => respond("interested")}
              >
                I am interested
              </Button>
            )}
            <Button
              type="button"
              disabled={closed}
              onClick={() => respond("registered")}
            >
              {closed ? "Registration closed" : "Register"}
            </Button>
          </>
        )}
        {s === "registered" && started && (
          <Button type="button" onClick={() => respond("attended")}>
            I attended
          </Button>
        )}
        {s === "registered" && !started && (
          <p className="text-sm text-muted">
            You are registered. You can mark attendance once the event starts.
          </p>
        )}
        {s === null && started && (
          <p className="text-sm text-muted">This event has already started.</p>
        )}
      </div>
      {(s === "attended" || s === "evidence_submitted") && (
        <form
          onSubmit={sendEvidence}
          aria-label="Participation evidence"
          className="mt-4 space-y-3"
        >
          <Field
            id="evidence"
            label="Proof of taking part"
            hint="Certificate, photo or report links. One per line."
          >
            <Textarea
              id="evidence"
              className="min-h-20"
              value={links}
              onChange={(e) => setLinks(e.target.value)}
              placeholder="https://…"
            />
          </Field>
          <Button type="submit">
            {s === "evidence_submitted" ? "Add more evidence" : "Send evidence"}
          </Button>
        </form>
      )}
      {event.evidenceLinks.length > 0 && (
        <ul className="mt-4 space-y-0.5 text-sm">
          {event.evidenceLinks.map((l) => (
            <li key={l}>
              <a
                href={l}
                target="_blank"
                rel="noreferrer noopener"
                className="break-all text-ocean hover:underline"
              >
                {l}
              </a>
            </li>
          ))}
        </ul>
      )}
      {error && (
        <p role="alert" className="mt-3 text-sm font-medium text-amber">
          {error}
        </p>
      )}
    </Panel>
  );
}

/** /student/events/:eventId */
export default function EventDetailsPage() {
  const { eventId = "" } = useParams();
  const state = useStudentData((api) => api.getEvent(eventId), [eventId]);
  return (
    <>
      <BackLink to="/student/events">All events</BackLink>
      <Query state={state} label="Loading event">
        {(e) => (
          <PortalPage title={e.title} subtitle={e.category}>
            <div className="grid gap-6 lg:grid-cols-3">
              <Panel title="About this event" className="lg:col-span-2">
                <p className="text-sm leading-relaxed">{e.description}</p>
                <dl className="mt-5 grid gap-4 text-sm sm:grid-cols-2">
                  {[
                    [
                      "Date",
                      e.endDate
                        ? `${formatDate(e.startDate)} to ${formatDate(e.endDate)}`
                        : formatDate(e.startDate),
                    ],
                    ["Where", `${e.mode} · ${e.location}`],
                    ["Organiser", e.organizer],
                    ["Who can join", e.eligibility],
                    [
                      "Register by",
                      e.registrationDeadline
                        ? formatDate(e.registrationDeadline)
                        : "No deadline",
                    ],
                  ].map(([k, v]) => (
                    <div key={k}>
                      <dt className="text-xs font-semibold tracking-wider text-muted uppercase">
                        {k}
                      </dt>
                      <dd>{v}</dd>
                    </div>
                  ))}
                </dl>
                {e.link && (
                  <a
                    href={e.link}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="mt-5 inline-block text-sm font-medium text-ocean hover:underline"
                  >
                    Official page
                  </a>
                )}
              </Panel>
              <Actions key={`${e.id}-${e.myStatus}`} event={e} />
            </div>
          </PortalPage>
        )}
      </Query>
    </>
  );
}
