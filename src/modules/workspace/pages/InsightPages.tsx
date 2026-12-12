import { Download, Printer } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { portal } from "@portal/config";
import { designationNames } from "@/portals/me";
import { PortalPage } from "@/components/portal/PortalPage";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/input";
import { Panel } from "@/modules/student/components/Panel";
import { EmptyBlock, Query } from "@/modules/student/components/States";
import { todayISO } from "@/modules/student/services/dates";
import { cn } from "@/lib/utils";
import { save, useData } from "../api";
import { downloadCsv } from "../components/csv";
import { pct, score, textLink } from "../components/format";
import { FormError } from "../components/FormDialog";
import { Gantt } from "../components/Gantt";
import { TrendChart } from "../components/TrendChart";
import { HealthBadge, Segmented, Stat, Table, WorkloadBadge, type Column } from "../components/ui";
import { useAction } from "../components/useAction";
import type { Analytics, AvailableStudent, ProjectDetail, ProjectRow } from "../types";

const periods = [
  { value: "7", label: "Last 7 days" },
  { value: "30", label: "Last 30 days" },
  { value: "0", label: "Overall" },
] as const;
const healthText = { on_track: "On track", at_risk: "At risk", delayed: "Delayed", not_started: "Not started", completed: "Completed", archived: "Archived" };

function exportProjects(a: Analytics, label: string) {
  downloadCsv(
    `project-report-${label}-${todayISO()}.csv`,
    ["Project", "Status", "Health", "Stage", "Verified progress %", "Tasks", "Tasks approved", "Overdue tasks", "Completion %", "On time %", "Weekly updates %", "Mentor score", "Sent back %", "Milestones reached", "Milestones", "Deliverables pending", "Open blockers", "Team lead", "Mentors", "Start", "End"],
    a.projects.map((p) => [p.title, p.status, healthText[p.health], p.stageName, p.progress, p.tasks, p.approvedTasks, p.overdueTasks, p.completion, p.onTime, p.reporting, p.technical, p.revisions, p.milestonesReached, p.milestones, p.pendingDeliverables, p.openIssues, p.leads.join("; "), p.mentors.join("; "), p.startDate, p.endDate]),
  );
}
function exportStudents(a: Analytics, label: string) {
  downloadCsv(
    `student-report-${label}-${todayISO()}.csv`,
    ["Student", "Projects", "Tasks", "Tasks approved", "Open tasks", "Overdue tasks", "Workload", "Completion %", "On time %", "Weekly updates %", "Mentor score", "Sent back %", "Hours reported"],
    a.students.map((s) => [s.name, s.projects, s.tasks, s.approvedTasks, s.openTasks, s.overdueTasks, s.workload, s.completion, s.onTime, s.reporting, s.technical, s.revisions, s.hours]),
  );
}

/** Performance of every project, student and mentor, with CSV and print. */
export function AnalyticsPage() {
  const [days, setDays] = useState<(typeof periods)[number]["value"]>("0");
  const state = useData<Analytics>(`/analytics?days=${days}`);
  const label = days === "7" ? "weekly" : days === "30" ? "monthly" : "overall";
  const late = (n: number) => <span className={cn(n > 0 && "font-semibold text-danger")}>{n}</span>;

  const projectColumns: Column<Analytics["projects"][number]>[] = [
    {
      key: "t",
      head: "Project",
      cell: (p) => (
        <Link to={`${portal.base}/projects/${p.id}`} className={textLink}>
          {p.title}
        </Link>
      ),
    },
    { key: "h", head: "Health", cell: (p) => <HealthBadge value={p.health} /> },
    { key: "v", head: "Verified", num: true, cell: (p) => `${p.progress}%` },
    { key: "o", head: "On time", num: true, cell: (p) => pct(p.onTime) },
    { key: "r", head: "Updates sent", num: true, cell: (p) => pct(p.reporting) },
    { key: "s", head: "Mentor score", num: true, cell: (p) => score(p.technical) },
    { key: "b", head: "Sent back", num: true, cell: (p) => pct(p.revisions) },
    { key: "m", head: "Milestones", num: true, cell: (p) => `${p.milestonesReached} / ${p.milestones}` },
    { key: "d", head: "Deliverables pending", num: true, cell: (p) => p.pendingDeliverables },
    { key: "l", head: "Overdue", num: true, cell: (p) => late(p.overdueTasks) },
  ];
  const studentColumns: Column<Analytics["students"][number]>[] = [
    {
      key: "n",
      head: "Student",
      cell: (s) => (
        <Link to={`${portal.base}/people/${s.id}`} className={textLink}>
          {s.name}
        </Link>
      ),
    },
    { key: "p", head: "Projects", num: true, cell: (s) => s.projects },
    { key: "c", head: "Approved", num: true, cell: (s) => `${s.approvedTasks} / ${s.tasks}` },
    { key: "o", head: "On time", num: true, cell: (s) => pct(s.onTime) },
    { key: "r", head: "Updates sent", num: true, cell: (s) => pct(s.reporting) },
    { key: "s", head: "Mentor score", num: true, cell: (s) => score(s.technical) },
    { key: "b", head: "Sent back", num: true, cell: (s) => pct(s.revisions) },
    { key: "l", head: "Overdue", num: true, cell: (s) => late(s.overdueTasks) },
    { key: "w", head: "Workload", cell: (s) => <WorkloadBadge value={s.workload} /> },
  ];

  return (
    <PortalPage
      title="Analytics"
      subtitle={days === "0" ? "Results since each project began." : "Work that was due or approved in this period. Health, milestones and workload are as of today."}
      actions={
        <Button variant="secondary" className="print:hidden" onClick={() => window.print()}>
          <Printer aria-hidden /> Print or save as PDF
        </Button>
      }
    >
      <div className="mb-6 print:hidden">
        <Segmented label="Period" value={days} options={[...periods]} onChange={setDays} />
      </div>
      <Query state={state} label="Loading analytics">
        {(a) => (
          <div className="space-y-8">
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              <Stat label="Average verified progress" value={pct(a.summary.progress)} note="Across current projects" />
              <Stat label="Tasks approved" value={pct(a.summary.completion)} note="Of tasks in this period" />
              <Stat label="Handed in on time" value={pct(a.summary.onTime)} />
              <Stat label="Weekly updates sent" value={pct(a.summary.reporting)} />
              <Stat label="Mentor score" value={score(a.summary.technical)} />
              <Stat label="Sent back for changes" value={pct(a.summary.revisions)} />
              <Stat label="Milestones reached" value={`${a.summary.milestonesReached} / ${a.summary.milestones}`} />
              <Stat label="Deliverables pending" value={a.summary.pendingDeliverables} />
            </div>
            <Panel title="Tasks due and approved each week">
              <TrendChart points={a.trend} />
            </Panel>
            <section>
              <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-lg font-bold">Projects</h2>
                <Button size="sm" variant="secondary" className="print:hidden" onClick={() => exportProjects(a, label)}>
                  <Download aria-hidden /> Export CSV
                </Button>
              </div>
              {a.projects.length === 0 ? <EmptyBlock title="No projects yet" /> : <Table caption="Project performance" columns={projectColumns} rows={a.projects} />}
            </section>
            <section>
              <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-lg font-bold">Students</h2>
                <Button size="sm" variant="secondary" className="print:hidden" onClick={() => exportStudents(a, label)}>
                  <Download aria-hidden /> Export CSV
                </Button>
              </div>
              {a.students.length === 0 ? <EmptyBlock title="No students yet" /> : <Table caption="Student performance" columns={studentColumns} rows={a.students} />}
            </section>
            <section>
              <h2 className="mb-3 text-lg font-bold">Mentors</h2>
              {a.mentors.length === 0 ? (
                <EmptyBlock title="No mentors yet" />
              ) : (
                <Table
                  caption="Mentor activity"
                  rows={a.mentors}
                  columns={[
                    {
                      key: "n",
                      head: "Mentor",
                      cell: (x) => (
                        <Link to={`${portal.base}/people/${x.id}`} className={textLink}>
                          {x.name}
                        </Link>
                      ),
                    },
                    { key: "k", head: "Type", cell: (x) => designationNames[x.designation] },
                    { key: "p", head: "Projects", num: true, cell: (x) => x.projects },
                    { key: "s", head: "Students", num: true, cell: (x) => x.students },
                    { key: "a", head: "Tasks assigned", num: true, cell: (x) => x.assigned },
                    { key: "r", head: "Reviews done", num: true, cell: (x) => x.reviewed },
                    { key: "w", head: "Waiting", num: true, cell: (x) => x.waiting },
                  ]}
                />
              )}
            </section>
            <p className="text-xs text-muted">A dash means there is nothing to measure yet.</p>
          </div>
        )}
      </Query>
    </PortalPage>
  );
}

function ProjectTimeline({ rows }: { rows: ProjectRow[] }) {
  return (
    <Gantt
      caption="Project timelines"
      rows={rows.map((p) => ({
        id: p.id,
        label: p.title,
        note: `${p.stageName}, ${p.progress}% verified`,
        to: `${portal.base}/projects/${p.id}?tab=timeline`,
        start: p.startDate,
        end: p.endDate ?? p.nextMilestone?.dueDate ?? p.startDate,
        progress: p.progress,
        tone: p.status === "Completed" ? "done" : p.health === "delayed" ? "late" : "main",
        points: p.nextMilestone ? [{ id: p.id, date: p.nextMilestone.dueDate, label: p.nextMilestone.title, done: false }] : [],
      }))}
    />
  );
}

/** Every project on one Gantt chart. */
export function TimelinePage() {
  const state = useData<ProjectRow[]>("/projects");
  return (
    <PortalPage title="Timeline" subtitle="All projects by date. The filled part is verified progress and the diamond is the next milestone. Open a project to see its tasks.">
      <Query state={state} label="Loading timeline">
        {(all) => (
          <Panel>
            <ProjectTimeline rows={all.filter((p) => p.status !== "Archived").sort((a, b) => a.startDate.localeCompare(b.startDate))} />
          </Panel>
        )}
      </Query>
    </PortalPage>
  );
}

/** Who has room, by skill, so work can be shared out fairly. */
export function WorkloadPage() {
  const students = useData<AvailableStudent[]>("/people/available");
  const projects = useData<ProjectRow[]>("/projects");
  const { busy, error, run } = useAction();
  const [skill, setSkill] = useState("");
  const [target, setTarget] = useState("");
  const open = (projects.data ?? []).filter((p) => p.status === "Active" || p.status === "Planning");

  const columns = (most: number): Column<AvailableStudent>[] => [
    {
      key: "n",
      head: "Student",
      cell: (s) => (
        <>
          <Link to={`${portal.base}/people/${s.id}`} className={textLink}>
            {s.name}
          </Link>
          <span className="block text-xs text-muted">{[s.department, s.year].filter(Boolean).join(", ")}</span>
        </>
      ),
    },
    { key: "s", head: "Skills", cell: (s) => <span className="block max-w-64 text-xs whitespace-normal text-muted">{s.skills.join(", ") || "None listed"}</span> },
    { key: "p", head: "Projects", num: true, cell: (s) => s.projectIds.length },
    {
      key: "o",
      head: "Open tasks",
      cell: (s) => (
        <div className="flex items-center gap-2.5">
          <span className="w-4 text-right tabular-nums">{s.openTasks}</span>
          <span className="h-2 w-28 rounded-full bg-frost" aria-hidden>
            <span className={cn("block h-full rounded-full", s.workload === "heavy" ? "bg-danger" : "bg-[var(--chart-1)]")} style={{ width: `${(s.openTasks / most) * 100}%` }} />
          </span>
        </div>
      ),
    },
    { key: "w", head: "Workload", cell: (s) => <WorkloadBadge value={s.workload} /> },
    ...(target
      ? [
          {
            key: "a",
            head: "Team",
            cell: (s: AvailableStudent) =>
              s.projectIds.includes(target) ? (
                <span className="text-xs text-muted">On the team</span>
              ) : (
                <Button size="sm" variant="secondary" disabled={busy} onClick={() => void run(() => save<ProjectDetail>("POST", `/projects/${target}/members`, { userId: s.id }), `${s.name} added`)}>
                  Add
                </Button>
              ),
          },
        ]
      : []),
  ];

  return (
    <PortalPage title="Workload" subtitle="Every active student with their skills and open tasks, least busy first. Choose a project to add students to its team.">
      <Query state={students} label="Loading students">
        {(all) => {
          const skills = [...new Set(all.flatMap((s) => s.skills))].sort((a, b) => a.localeCompare(b));
          const shown = all.filter((s) => !skill || s.skills.includes(skill)).sort((a, b) => a.openTasks - b.openTasks || a.projectIds.length - b.projectIds.length);
          return (
            <>
              <div className="mb-5 grid gap-3 sm:grid-cols-2 lg:max-w-2xl">
                <Select aria-label="Skill" value={skill} onChange={(e) => setSkill(e.target.value)}>
                  <option value="">Any skill</option>
                  {skills.map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </Select>
                <Select aria-label="Project to staff" value={target} onChange={(e) => setTarget(e.target.value)}>
                  <option value="">Choose a project to staff</option>
                  {open.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.title}
                    </option>
                  ))}
                </Select>
              </div>
              <FormError error={error} />
              <Table caption="Student workload" columns={columns(Math.max(6, ...all.map((s) => s.openTasks)))} rows={shown} />
              <p className="mt-3 text-xs text-muted">Light is up to 2 open tasks, balanced is 3 to 5, heavy is 6 or more.</p>
            </>
          );
        }}
      </Query>
    </PortalPage>
  );
}
