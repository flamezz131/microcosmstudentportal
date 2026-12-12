import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { EvidenceLinks } from "@/modules/student/components/EvidenceLinks";
import { EmptyBlock } from "@/modules/student/components/States";
import { timeAgo } from "@/modules/student/services/dates";
import { formatDate } from "@/lib/utils";
import { save } from "../api";
import type { ProjectReport, ReportNumbers } from "../types";
import { FormError } from "./FormDialog";
import { Pill, Prose } from "./ui";
import { useAction } from "./useAction";

/** The team's figures for the week, filled in by the server. */
export function Numbers({ n }: { n: ReportNumbers }) {
  const rows = [
    ["Tasks approved", n.approved],
    ["Tasks due", n.due],
    ["Overdue now", n.overdue],
    ["In review", n.inReview],
    ["Updates sent", `${n.updates} of ${n.team}`],
    ["Hours", n.hours],
    ["Open blockers", n.openIssues],
    ["Verified progress", `${n.progress}%`],
  ];
  return (
    <dl className="grid grid-cols-2 gap-x-6 gap-y-2 rounded-control bg-frost/60 p-4 text-sm sm:grid-cols-4">
      {rows.map(([k, v]) => (
        <div key={k}>
          <dt className="text-xs text-muted">{k}</dt>
          <dd className="font-semibold tabular-nums">{v}</dd>
        </div>
      ))}
    </dl>
  );
}

function Report({ r, showProject }: { r: ProjectReport; showProject: boolean }) {
  const { busy, error, run } = useAction();
  const [reply, setReply] = useState("");
  const send = (e: FormEvent) => {
    e.preventDefault();
    void run(() => save("POST", `/project-reports/${r.id}/feedback`, { text: reply }), "Feedback sent");
  };
  const parts = [
    ["Completed", r.completed],
    ["Challenges", r.challenges],
    ["Next week", r.nextPlan],
  ].filter(([, v]) => v);
  return (
    <li className="rounded-card border border-line bg-white p-5 shadow-soft">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-semibold">{showProject ? r.projectTitle : `Week of ${formatDate(r.weekStart)}`}</h2>
          <p className="text-xs text-muted">
            {showProject && `Week of ${formatDate(r.weekStart)} · `}
            {r.author} · sent {timeAgo(r.submittedAt)}
          </p>
        </div>
        <Pill tone={r.reviewedAt ? "done" : "warn"}>{r.reviewedAt ? "Answered" : "Waiting for the mentor"}</Pill>
      </div>
      <div className="mt-4">
        <Numbers n={r.numbers} />
      </div>
      <dl className="mt-4 grid gap-4 sm:grid-cols-3">
        {parts.map(([k, v]) => (
          <div key={k}>
            <dt className="text-xs font-semibold text-muted">{k}</dt>
            <dd>
              <Prose>{v!}</Prose>
            </dd>
          </div>
        ))}
      </dl>
      {r.links.length > 0 && <EvidenceLinks links={r.links} className="mt-3 space-y-0.5 text-sm" />}
      {r.feedback && (
        <div className="mt-4 rounded-control bg-frost/60 p-3 text-sm">
          <p className="text-xs font-semibold text-muted">{r.reviewer}</p>
          <Prose>{r.feedback}</Prose>
        </div>
      )}
      {r.canReview && (
        <form onSubmit={send} className="mt-4 flex gap-2">
          <Input aria-label={`Feedback for ${r.projectTitle}`} placeholder="Write feedback for the team" value={reply} maxLength={1000} onChange={(e) => setReply(e.target.value)} />
          <Button type="submit" variant="secondary" disabled={busy || !reply.trim()}>
            Send
          </Button>
        </form>
      )}
      <FormError error={error} />
    </li>
  );
}

/** Weekly project reports, newest week first. Mentors answer each one once. */
export function ProjectReports({ reports, showProject = true }: { reports: ProjectReport[]; showProject?: boolean }) {
  if (reports.length === 0) return <EmptyBlock title="No project reports yet" text="The team lead sends one report a week for the whole project." />;
  return (
    <ul className="space-y-4">
      {reports.map((r) => (
        <Report key={r.id} r={r} showProject={showProject} />
      ))}
    </ul>
  );
}
