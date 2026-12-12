import { ChevronLeft, ChevronRight } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { portal } from "@portal/config";
import { Button, ButtonLink } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { EvidenceLinks } from "@/modules/student/components/EvidenceLinks";
import { Panel } from "@/modules/student/components/Panel";
import { Query } from "@/modules/student/components/States";
import { StatusBadge } from "@/modules/student/components/StatusBadge";
import { addDays, timeAgo, todayISO, weekStart } from "@/modules/student/services/dates";
import { formatDate } from "@/lib/utils";
import { save, useData } from "../api";
import type { Week, WeeklyUpdate } from "../types";
import { FormError } from "./FormDialog";
import { WeekPlanDialog } from "./planDialogs";
import { DeliverableBadge, Prose } from "./ui";
import { useAction } from "./useAction";

/** One student's weekly update with the feedback under it. */
export function Update({ u, canReply }: { u: WeeklyUpdate; canReply: boolean }) {
  const { busy, error, run } = useAction();
  const [reply, setReply] = useState("");
  const send = async (e: FormEvent) => {
    e.preventDefault();
    if (await run(() => save("POST", `/weekly-updates/${u.id}/feedback`, { text: reply }), "Feedback sent")) setReply("");
  };
  const parts = [
    ["Completed", u.workCompleted],
    ["Pending", u.tasksPending],
    ["Challenges", u.challenges],
    ["Contributions", u.contributions],
    ["Next week", u.nextWeekPlan],
  ].filter(([, v]) => v);
  return (
    <li className="rounded-card border border-line bg-white p-5 shadow-soft">
      <div className="flex items-baseline justify-between gap-3">
        <h3 className="font-semibold">{u.student.name}</h3>
        <p className="text-xs text-muted">
          {u.hours} h · sent {timeAgo(u.submittedAt)}
        </p>
      </div>
      <dl className="mt-3 grid gap-3 sm:grid-cols-2">
        {parts.map(([k, v]) => (
          <div key={k}>
            <dt className="text-xs font-semibold text-muted">{k}</dt>
            <dd>
              <Prose>{v!}</Prose>
            </dd>
          </div>
        ))}
      </dl>
      {u.links.length > 0 && <EvidenceLinks links={u.links} className="mt-3 space-y-0.5 text-sm" />}
      {u.feedback.length > 0 && (
        <ul className="mt-4 space-y-2">
          {u.feedback.map((f) => (
            <li key={f.id} className="rounded-control bg-frost/60 p-3 text-sm">
              <p className="text-xs font-semibold text-muted">
                {f.author} ({f.authorRole}) · {timeAgo(f.createdAt)}
              </p>
              <Prose>{f.text}</Prose>
            </li>
          ))}
        </ul>
      )}
      {canReply && (
        <form onSubmit={send} className="mt-4 flex gap-2">
          <Input aria-label={`Feedback for ${u.student.name}`} placeholder="Write feedback" value={reply} maxLength={1000} onChange={(e) => setReply(e.target.value)} />
          <Button type="submit" variant="secondary" disabled={busy || !reply.trim()}>
            Send
          </Button>
        </form>
      )}
      <FormError error={error} />
    </li>
  );
}

/**
 * Weekly tracking: the plan, the tasks of that week and the updates. Every past week stays available.
 * `full`: sees the whole team. `writes`: sends an update of their own. */
export function WeeklyTab({ projectId, startDate, editable, archived, full, writes }: { projectId: string; startDate: string; editable: boolean; archived: boolean; full: boolean; writes: boolean }) {
  const current = weekStart(todayISO());
  const [week, setWeek] = useState(current);
  const [planning, setPlanning] = useState(false);
  const state = useData<Week>(`/projects/${encodeURIComponent(projectId)}/weeks/${week}`);

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center gap-2">
        <Button size="icon" variant="secondary" aria-label="Previous week" disabled={week <= startDate} onClick={() => setWeek(addDays(week, -7))}>
          <ChevronLeft aria-hidden />
        </Button>
        <p className="min-w-52 text-center font-semibold tabular-nums">
          {formatDate(week)} to {formatDate(addDays(week, 6))}
        </p>
        <Button size="icon" variant="secondary" aria-label="Next week" onClick={() => setWeek(addDays(week, 7))}>
          <ChevronRight aria-hidden />
        </Button>
        {week !== current && (
          <Button size="sm" variant="ghost" onClick={() => setWeek(current)}>
            This week
          </Button>
        )}
      </div>
      <Query state={state} label="Loading week">
        {(w) => (
          <div className="space-y-6">
            <div className="grid items-start gap-6 lg:grid-cols-2">
              <Panel
                title="Weekly plan"
                action={
                  editable && (
                    <Button size="sm" variant="secondary" onClick={() => setPlanning(true)}>
                      {w.plan ? "Edit plan" : "Plan this week"}
                    </Button>
                  )
                }
              >
                {w.plan ? (
                  <>
                    <ul className="list-disc space-y-1 pl-5 text-sm">
                      {w.plan.objectives.map((o) => (
                        <li key={o}>{o}</li>
                      ))}
                    </ul>
                    {w.plan.expectedOutcome && (
                      <>
                        <h3 className="mt-4 text-sm font-bold">Expected outcome</h3>
                        <Prose>{w.plan.expectedOutcome}</Prose>
                      </>
                    )}
                  </>
                ) : (
                  <p className="text-sm text-muted">No plan for this week.</p>
                )}
              </Panel>
              <Panel title="Due or approved this week">
                {w.tasks.length + w.deliverables.length === 0 && <p className="text-sm text-muted">Nothing due this week.</p>}
                <ul className="divide-y divide-line">
                  {w.deliverables.map((d) => (
                    <li key={d.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                      <span>
                        <span className="font-semibold">{d.title}</span>
                        <span className="block text-xs text-muted">Deliverable · {formatDate(d.dueDate)}</span>
                      </span>
                      <DeliverableBadge value={d.state} />
                    </li>
                  ))}
                  {w.tasks.map((t) => (
                    <li key={t.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                      <span>
                        <Link to={`${portal.base}/tasks/${t.id}`} className="font-semibold hover:text-ocean hover:underline">
                          {t.title}
                        </Link>
                        <span className="block text-xs text-muted">
                          {full && `${t.student.name} · `}
                          {formatDate(t.dueDate)}
                        </span>
                      </span>
                      <StatusBadge status={t.status} />
                    </li>
                  ))}
                </ul>
              </Panel>
            </div>
            <section>
              <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-lg font-bold">{full ? "Student updates" : "Your update"}</h2>
                {writes && !archived && w.weekStart <= current && (
                  <ButtonLink size="sm" to={`${portal.base}/progress`}>
                    Write my update
                  </ButtonLink>
                )}
              </div>
              {w.missing.length > 0 && (
                <p className="mb-4 text-sm">
                  <span className="font-semibold text-amber">No update yet:</span> {w.missing.map((m) => m.name).join(", ")}
                </p>
              )}
              {w.updates.length === 0 && w.missing.length === 0 && <p className="text-sm text-muted">No updates for this week.</p>}
              <ul className="space-y-4">
                {w.updates.map((u) => (
                  <Update key={u.id} u={u} canReply={full && !archived} />
                ))}
              </ul>
            </section>
            {planning && <WeekPlanDialog projectId={projectId} weekStart={w.weekStart} plan={w.plan} onClose={() => setPlanning(false)} />}
          </div>
        )}
      </Query>
    </div>
  );
}
