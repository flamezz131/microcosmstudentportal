import { Plus } from "lucide-react";
import { useState, type FormEvent, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { portal } from "@portal/config";
import { useMe } from "@/portals/me";
import { PortalPage } from "@/components/portal/PortalPage";
import { Button } from "@/components/ui/button";
import { Field, Input, Select, Textarea } from "@/components/ui/input";
import { EvidenceInput } from "@/modules/student/components/EvidenceInput";
import { Panel } from "@/modules/student/components/Panel";
import { ProgressBar } from "@/modules/student/components/ProgressBar";
import { EmptyBlock, Query } from "@/modules/student/components/States";
import { StatusBadge } from "@/modules/student/components/StatusBadge";
import { useEvidence } from "@/modules/student/components/useEvidence";
import { addDays, dueLabel, todayISO, weekStart } from "@/modules/student/services/dates";
import { cn } from "@/lib/utils";
import { save, useData } from "../api";
import { pct, score, textLink } from "../components/format";
import { FormError } from "../components/FormDialog";
import { TaskDialog } from "../components/planDialogs";
import { Numbers, ProjectReports } from "../components/ProjectReports";
import { HealthBadge, Stat, Table, WorkloadBadge } from "../components/ui";
import { useAction } from "../components/useAction";
import { WeeklyTab } from "../components/WeeklyTab";
import { withScope } from "../scope";
import type { PersonRow, ProjectDetail, ProjectReport, ProjectRow, ReportNumbers, Scope } from "../types";

/** "admin" covers every running project. */
type Guided = { scope: "lead" | "mentor" | "admin" };

/** The projects this page is about: the one a team lead leads, or the ones a mentor guides. */
function useGuided(scope: Guided["scope"]): { project: ProjectDetail | null; picker: ReactNode; state: ReturnType<typeof useData<ProjectDetail>> } {
  const me = useMe();
  const all = useData<ProjectRow[]>(scope === "admin" ? "/projects" : null).data ?? [];
  const projects = scope === "lead" ? me.leads : scope === "mentor" ? me.mentors : all.filter((p) => p.status === "Active" || p.status === "Planning");
  const [picked, setPicked] = useState("");
  const id = projects.some((p) => p.id === picked) ? picked : projects[0]?.id;
  const state = useData<ProjectDetail>(id ? `/projects/${id}` : null);
  const picker =
    projects.length > 1 ? (
      <Select aria-label="Project" value={id} onChange={(e) => setPicked(e.target.value)} className="sm:w-80">
        {projects.map((p) => (
          <option key={p.id} value={p.id}>
            {p.title}
          </option>
        ))}
      </Select>
    ) : null;
  return { project: state.data, picker, state };
}

const NoProject = ({ scope }: Guided) => <EmptyBlock title={scope === "lead" ? "You do not lead a running project" : "You do not mentor a running project"} text="An admin sets roles in each project." />;

/** Give work to each student: one card per person with their open tasks. */
export function AssignPage({ scope }: Guided) {
  const { project: p, picker, state } = useGuided(scope);
  const [dialog, setDialog] = useState<{ ids: string[]; daily: boolean } | null>(null);
  const none = useNone(scope);
  return (
    <PortalPage
      title="Assign tasks"
      subtitle={p ? `${p.title}. Give each student their daily tasks, or one task to several people.` : undefined}
      actions={
        p && (
          <Button onClick={() => setDialog({ ids: [], daily: false })}>
            <Plus aria-hidden /> New task
          </Button>
        )
      }
    >
      {picker && <div className="mb-5">{picker}</div>}
      {none ? (
        <NoProject scope={scope} />
      ) : (
        <Query state={state} label="Loading the team">
          {(d) => {
            const team = d.team.filter((m) => m.teamRole !== "mentor" && m.status === "active");
            if (team.length === 0) return <EmptyBlock title="No students on this project yet" text="An admin adds people to a project." />;
            return (
              <div className="grid items-start gap-5 md:grid-cols-2 xl:grid-cols-3">
                {team.map((m) => {
                  const all = d.taskList.filter((t) => t.student.id === m.id);
                  const open = all.filter((t) => t.status !== "approved");
                  return (
                    <Panel key={m.id}>
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <h2 className="font-semibold">{m.name}</h2>
                          <p className="text-xs text-muted">{m.teamRole === "lead" ? "Team lead" : m.memberRole}</p>
                        </div>
                        <Button size="sm" variant="secondary" aria-label={`Assign today's task to ${m.name}`} onClick={() => setDialog({ ids: [m.id], daily: true })}>
                          Assign
                        </Button>
                      </div>
                      <p className="mt-4 mb-1 text-xs text-muted">
                        {all.length - open.length} of {all.length} approved
                      </p>
                      <ProgressBar value={all.length ? ((all.length - open.length) / all.length) * 100 : 0} label={`Tasks approved for ${m.name}`} />
                      <ul className="mt-3 divide-y divide-line">
                        {open.map((t) => (
                          <li key={t.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                            <span className="min-w-0">
                              <Link to={`${portal.base}/tasks/${t.id}`} className="font-semibold hover:text-ocean hover:underline">
                                {t.title}
                              </Link>
                              {t.status !== "submitted" && <span className={cn("block text-xs text-muted", t.late && "font-semibold text-danger")}>{dueLabel(t.dueDate)}</span>}
                            </span>
                            <StatusBadge status={t.status} />
                          </li>
                        ))}
                        {open.length === 0 && <li className="py-2.5 text-sm text-muted">No open tasks.</li>}
                      </ul>
                    </Panel>
                  );
                })}
              </div>
            );
          }}
        </Query>
      )}
      {dialog && p && <TaskDialog projectId={p.id} studentIds={dialog.ids} daily={dialog.daily} onClose={() => setDialog(null)} />}
    </PortalPage>
  );
}

function useNone(scope: Guided["scope"]): boolean {
  const me = useMe();
  return scope !== "admin" && (scope === "lead" ? me.leads : me.mentors).length === 0;
}

/** How the project and each student are doing, with the week's plan and updates. */
export function ProgressPage({ scope }: Guided) {
  const { project, picker, state } = useGuided(scope);
  const none = useNone(scope);
  const people = useData<PersonRow[]>(project ? `/people?project_id=${encodeURIComponent(project.id)}` : null);
  const team = new Set(project?.team.filter((m) => m.teamRole !== "mentor").map((m) => m.id));
  const rows = (people.data ?? []).filter((p) => team.has(p.id));
  return (
    <PortalPage title={scope === "lead" ? "Team progress" : "Progress"} subtitle={project?.title}>
      {picker && <div className="mb-5">{picker}</div>}
      {none ? (
        <NoProject scope={scope} />
      ) : (
        <Query state={state} label="Loading progress">
          {(p) => (
            <div className="space-y-8">
              <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                <Stat label="Verified progress" value={`${p.progress}%`} note="Approved tasks and deliverables" />
                <Stat label="Tasks approved" value={`${p.approvedTasks} / ${p.tasks}`} note={p.overdueTasks ? `${p.overdueTasks} overdue` : "None overdue"} alert={p.overdueTasks > 0} />
                <Stat label="Milestones reached" value={`${p.milestonesReached} / ${p.milestones}`} />
                <div className="rounded-card border border-line bg-white p-4 shadow-soft">
                  <p className="mb-2 text-sm text-muted">Health</p>
                  <HealthBadge value={p.health} />
                  <p className="mt-2 text-xs text-muted">{p.healthReasons.join(", ")}</p>
                </div>
              </div>
              <section>
                <h2 className="mb-3 text-lg font-bold">Students</h2>
                <Table
                  caption="Progress of each student"
                  rows={rows}
                  columns={[
                    {
                      key: "n",
                      head: "Student",
                      cell: (s) => (
                        <Link to={`${portal.base}/people/${s.id}`} className={textLink}>
                          {s.name}
                        </Link>
                      ),
                    },
                    { key: "a", head: "Approved", num: true, cell: (s) => s.numbers && `${s.numbers.approvedTasks} / ${s.numbers.tasks}` },
                    { key: "l", head: "Overdue", num: true, cell: (s) => s.numbers && <span className={cn(s.numbers.overdueTasks > 0 && "font-semibold text-danger")}>{s.numbers.overdueTasks}</span> },
                    { key: "t", head: "On time", num: true, cell: (s) => s.numbers && pct(s.numbers.onTime) },
                    { key: "u", head: "Updates sent", num: true, cell: (s) => s.numbers && pct(s.numbers.reporting) },
                    { key: "m", head: "Mentor score", num: true, cell: (s) => s.numbers && score(s.numbers.technical) },
                    { key: "w", head: "Workload", cell: (s) => s.numbers && <WorkloadBadge value={s.numbers.workload} /> },
                  ]}
                />
              </section>
              <section>
                <h2 className="mb-3 text-lg font-bold">Week by week</h2>
                <WeeklyTab key={p.id} projectId={p.id} startDate={addDays(p.startDate, -7)} editable archived={false} full writes={false} />
              </section>
            </div>
          )}
        </Query>
      )}
    </PortalPage>
  );
}

function ReportForm({ project, sent }: { project: ProjectDetail; sent: ProjectReport[] }) {
  const { busy, error, run } = useAction();
  const evidence = useEvidence();
  const [week, setWeek] = useState(weekStart(todayISO()));
  const numbers = useData<ReportNumbers>(`/projects/${project.id}/report-numbers/${week}`).data;
  const old = sent.find((r) => r.weekStart === week);
  const locked = !!old?.reviewedAt;
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const read = (k: string) => String(f.get(k) ?? "");
    const links = [...(old?.links ?? []), ...evidence.all()];
    if (await run(() => save("PUT", `/projects/${project.id}/report`, { weekStart: week, completed: read("completed"), challenges: read("challenges"), nextPlan: read("nextPlan"), links }), old ? "Report corrected" : "Report sent to the mentor")) evidence.reset();
  };
  return (
    <Panel title={old ? "Correct this week's report" : "Write this week's report"}>
      <div className="mb-5 max-w-xs">
        <Field id="rep-week" label="Week starting (Monday)">
          <Input id="rep-week" type="date" value={week} max={todayISO()} onChange={(e) => e.target.value && setWeek(weekStart(e.target.value))} />
        </Field>
      </div>
      {numbers && (
        <div className="mb-5">
          <p className="mb-2 text-sm font-medium">Your team this week</p>
          <Numbers n={numbers} />
        </div>
      )}
      {locked ? (
        <p className="text-sm text-muted">The mentor has answered this report, so it can no longer be changed.</p>
      ) : (
        <form key={old?.id ?? week} onSubmit={submit} className="space-y-4" aria-label="Weekly project report">
          <Field id="rep-done" label="What the team completed">
            <Textarea id="rep-done" name="completed" required minLength={10} maxLength={4000} defaultValue={old?.completed} />
          </Field>
          <Field id="rep-hard" label="Challenges">
            <Textarea id="rep-hard" name="challenges" className="min-h-20" maxLength={4000} defaultValue={old?.challenges} />
          </Field>
          <Field id="rep-next" label="Plan for next week">
            <Textarea id="rep-next" name="nextPlan" className="min-h-20" required minLength={5} maxLength={4000} defaultValue={old?.nextPlan} />
          </Field>
          <EvidenceInput id="rep-links" label="Files and links" hint={old?.links.length ? `${old.links.length} already attached. Add more if needed.` : "Optional. One link per line, or attach files."} evidence={evidence} minHeight="min-h-16" />
          <FormError error={error} />
          <Button type="submit" disabled={busy}>
            {busy ? "Sending…" : old ? "Save correction" : "Send to the mentor"}
          </Button>
        </form>
      )}
    </Panel>
  );
}

/** The team lead's weekly report on the whole project, with the earlier ones below. */
export function LeadReportPage() {
  const { picker, state } = useGuided("lead");
  const none = useNone("lead");
  const id = state.data?.id;
  const reports = useData<ProjectReport[]>(id ? `/project-reports?project_id=${encodeURIComponent(id)}` : null);
  return (
    <PortalPage title="Weekly project report" subtitle={state.data ? `${state.data.title}. One report a week for the whole team.` : undefined}>
      {picker && <div className="mb-5">{picker}</div>}
      {none ? (
        <NoProject scope="lead" />
      ) : (
        <Query state={state}>
          {(project) => (
            <Query state={reports}>
              {(sent) => (
                <div className="space-y-8">
                  <ReportForm key={project.id} project={project} sent={sent} />
                  <section>
                    <h2 className="mb-3 text-lg font-bold">Sent reports</h2>
                    <ProjectReports reports={sent} showProject={false} />
                  </section>
                </div>
              )}
            </Query>
          )}
        </Query>
      )}
    </PortalPage>
  );
}

/** Weekly project reports for the mentor who answers them, and for admins. */
export function ProjectReportsPage({ scope = "" }: { scope?: Scope }) {
  const state = useData<ProjectReport[]>(withScope("/project-reports", scope));
  const [waiting, setWaiting] = useState(false);
  return (
    <PortalPage title="Weekly project reports" subtitle="One report a week from each team lead.">
      <label className="mb-5 flex items-center gap-2 text-sm">
        <input type="checkbox" className="size-4 accent-[var(--color-ocean)]" checked={waiting} onChange={(e) => setWaiting(e.target.checked)} /> Show only reports without feedback
      </label>
      <Query state={state} label="Loading reports">
        {(all) => <ProjectReports reports={all.filter((r) => !waiting || !r.reviewedAt)} />}
      </Query>
    </PortalPage>
  );
}

function TeamCard({ id }: { id: string }) {
  const state = useData<ProjectDetail>(`/projects/${id}`);
  const reports = useData<ProjectReport[]>(`/project-reports?project_id=${encodeURIComponent(id)}`).data ?? [];
  return (
    <Query state={state}>
      {(p) => (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-bold">
              <Link to={`${portal.base}/projects/${p.id}`} className="hover:text-ocean hover:underline">
                {p.title}
              </Link>
            </h2>
            <HealthBadge value={p.health} />
          </div>
          <div className="grid items-start gap-5 lg:grid-cols-2">
            <Panel title="Team">
              <ul className="divide-y divide-line text-sm">
                {p.team.map((m) => (
                  <li key={m.id} className="flex justify-between gap-4 py-2 first:pt-0 last:pb-0">
                    <span className="font-semibold">{m.name}</span>
                    <span className="text-right text-muted">{m.teamRole === "lead" ? "Team lead" : m.teamRole === "mentor" ? "Mentor" : m.memberRole}</span>
                  </li>
                ))}
              </ul>
            </Panel>
            <Panel title="This week's plan">
              {p.thisWeek ? (
                <ul className="list-disc space-y-1 pl-5 text-sm">
                  {p.thisWeek.objectives.map((o) => (
                    <li key={o}>{o}</li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-muted">No plan for this week yet.</p>
              )}
              <p className="mt-5 mb-1 flex justify-between text-xs text-muted">
                <span>Verified progress of the project</span>
                <span className="tabular-nums">{p.progress}%</span>
              </p>
              <ProgressBar value={p.progress} label={`${p.title} verified progress`} />
            </Panel>
          </div>
          {reports[0] && <ProjectReports reports={reports.slice(0, 1)} showProject={false} />}
        </section>
      )}
    </Query>
  );
}

/** For people who do not lead a team: who they work with, the week's plan and the latest project report. */
export function MyTeamPage() {
  const me = useMe();
  return (
    <PortalPage title="My team" subtitle="Who you work with, this week's plan and the latest project report.">
      {me.works.length === 0 ? (
        <EmptyBlock title="You are not on a project yet" text="An admin adds people to projects." />
      ) : (
        <div className="space-y-12">
          {me.works.map((p) => (
            <TeamCard key={p.id} id={p.id} />
          ))}
        </div>
      )}
    </PortalPage>
  );
}
