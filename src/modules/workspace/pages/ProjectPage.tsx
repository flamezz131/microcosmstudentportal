import { Pencil, Plus, Trash2 } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { portal } from "@portal/config";
import { useMe } from "@/portals/me";
import { PortalPage } from "@/components/portal/PortalPage";
import { Button } from "@/components/ui/button";
import { Field, Select, Textarea } from "@/components/ui/input";
import { BackLink } from "@/modules/student/components/BackLink";
import { ProfileLinks } from "../components/ProfileLinks";
import { Panel } from "@/modules/student/components/Panel";
import { ProgressBar } from "@/modules/student/components/ProgressBar";
import { Query } from "@/modules/student/components/States";
import { addDays, dueLabel, timeAgo } from "@/modules/student/services/dates";
import { cn, formatDate } from "@/lib/utils";
import { save, useData } from "../api";
import { Board } from "../components/Board";
import { Documents } from "../components/Documents";
import { textLink } from "../components/format";
import { FormDialog, FormError } from "../components/FormDialog";
import { text } from "../components/formData";
import { Gantt, type GanttRow } from "../components/Gantt";
import { Issues } from "../components/Issues";
import { teamRoleNames } from "../components/labels";
import { Meetings } from "../components/Meetings";
import { ProjectReports } from "../components/ProjectReports";
import { DeliverableDialog, MemberDialog, MilestoneDialog, ProjectDialog, TaskDialog } from "../components/planDialogs";
import { RepoPanel } from "../components/RepoPanel";
import { DocumentDialog, IssueDialog, MeetingDialog } from "../components/teamDialogs";
import { DeliverableBadge, HealthBadge, Pill, Prose, Segmented, Stat } from "../components/ui";
import { useAction } from "../components/useAction";
import { WeeklyTab } from "../components/WeeklyTab";
import type { DeliverableRow, DocumentRow, IssueRow, MeetingRow, Member, MilestoneRow, ProjectDetail, ProjectReport, TeamRole } from "../types";

const tabs = [
  ["overview", "Overview and team"],
  ["plan", "Plan and timeline"],
  ["tasks", "Tasks"],
  ["weekly", "Weekly progress"],
  ["records", "Records"],
] as const;
type TabId = (typeof tabs)[number][0];

const IconButton = ({ label, onClick, children }: { label: string; onClick: () => void; children: ReactNode }) => (
  <button type="button" aria-label={label} title={label} onClick={onClick} className="rounded-control p-2 text-muted hover:bg-frost hover:text-ink [&_svg]:size-4">
    {children}
  </button>
);

/** The ten lifecycle stages, worked out by the server from what has happened in the project. */
function Lifecycle({ p }: { p: ProjectDetail }) {
  return (
    <ol className="grid grid-cols-2 gap-x-3 gap-y-3 sm:grid-cols-5" aria-label="Project lifecycle">
      {p.lifecycle.map((name, i) => {
        const now = i === p.stage;
        return (
          <li key={name} aria-current={now ? "step" : undefined}>
            <span className={cn("block h-1.5 rounded-full", i < p.stage ? "bg-ocean-dark" : now ? "bg-gold" : "bg-frost")} aria-hidden />
            <span className={cn("mt-1.5 block text-xs", now ? "font-bold text-ink" : "text-muted")}>{name}</span>
          </li>
        );
      })}
    </ol>
  );
}

function Overview({ p }: { p: ProjectDetail }) {
  return (
    <div className="space-y-6">
      <Panel>
        <Lifecycle p={p} />
      </Panel>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Verified progress" value={`${p.progress}%`} note="Approved tasks and deliverables" />
        <Stat label="Tasks approved" value={`${p.approvedTasks} / ${p.tasks}`} note={p.overdueTasks ? `${p.overdueTasks} overdue` : "None overdue"} alert={p.overdueTasks > 0} />
        <Stat label="Milestones reached" value={`${p.milestonesReached} / ${p.milestones}`} note={p.nextMilestone ? `Next: ${p.nextMilestone.title}` : undefined} />
        <Stat label="Deliverables pending" value={p.pendingDeliverables} note={`of ${p.deliverables} in total`} />
      </div>
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Panel title="About this project">
            {p.description ? <Prose>{p.description}</Prose> : <p className="text-sm text-muted">No scope written yet.</p>}
            {p.objectives.length > 0 && (
              <>
                <h3 className="mt-5 text-sm font-bold">Objectives</h3>
                <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
                  {p.objectives.map((o) => (
                    <li key={o}>{o}</li>
                  ))}
                </ul>
              </>
            )}
          </Panel>
          {p.finalEvaluation && (
            <Panel title="Final evaluation">
              <Prose>{p.finalEvaluation}</Prose>
              {p.completedAt && <p className="mt-2 text-xs text-muted">Completed {timeAgo(p.completedAt)}</p>}
            </Panel>
          )}
          <Team p={p} />
          <RepoPanel url={p.repoUrl} projectId={p.id} canEdit={p.myRole !== "member" && p.status !== "Archived"} />
        </div>
        <div className="space-y-6">
          {p.healthReasons.length > 0 && (
            <Panel title="Needs attention">
              <ul className="space-y-1.5 text-sm">
                {p.healthReasons.map((r) => (
                  <li key={r}>{r}</li>
                ))}
              </ul>
            </Panel>
          )}
          <Panel title="This week" action={<Link to={`${portal.base}/projects/${p.id}?tab=weekly`} className={cn(textLink, "text-sm")}>Open week</Link>}>
            {p.thisWeek ? (
              <ul className="list-disc space-y-1 pl-5 text-sm">
                {p.thisWeek.objectives.map((o) => (
                  <li key={o}>{o}</li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted">No weekly plan yet.</p>
            )}
          </Panel>
          <Panel title="Dates">
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-muted">Start</dt>
                <dd>{formatDate(p.startDate)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted">End</dt>
                <dd>{p.endDate ? formatDate(p.endDate) : "Not set"}</dd>
              </div>
            </dl>
          </Panel>
        </div>
      </div>
    </div>
  );
}

const teamGroups = [
  { role: "lead", title: "Team lead", add: "Set team lead" },
  { role: "mentor", title: "Mentors", add: "Add mentor" },
  { role: "member", title: "Members", add: "Add member" },
] as const;

/** Who does what in this project. Admins change everything; the staff mentor can choose the team lead. */
function Team({ p }: { p: ProjectDetail }) {
  const me = useMe();
  const editable = me.role === "admin" && p.status !== "Archived";
  // The project's staff mentor may choose the team lead. Everything else is for admins.
  const promotes = editable || (me.role === "mentor" && p.myRole === "mentor" && p.status !== "Archived");
  const { busy, error, run } = useAction();
  const [adding, setAdding] = useState<TeamRole | null>(null);
  const [removing, setRemoving] = useState<Member | null>(null);
  const [promoting, setPromoting] = useState<Member | null>(null);
  const lead = p.team.find((m) => m.teamRole === "lead");
  const put = (m: Member, body: { teamRole: TeamRole; isMentor?: boolean }) => save("POST", `/projects/${p.id}/members`, { userId: m.id, ...body });
  const change = (m: Member, teamRole: TeamRole) => (teamRole === "lead" ? setPromoting(m) : void run(() => put(m, { teamRole }), `${m.name}: ${teamRoleNames[teamRole].toLowerCase()}`));
  return (
    <Panel title="Team">
      <FormError error={error} />
      <div className="space-y-5">
        {teamGroups.map((g) => {
          const people = p.team.filter((m) => m.teamRole === g.role);
          return (
            <section key={g.role}>
              <div className="flex items-center justify-between gap-3 border-b border-line pb-2">
                <h3 className="text-sm font-bold">{g.title}</h3>
                {editable && (g.role !== "lead" || people.length === 0) && (
                  <button type="button" onClick={() => setAdding(g.role)} className={cn(textLink, "text-sm")}>
                    {g.add}
                  </button>
                )}
              </div>
              {people.length === 0 && <p className="pt-2 text-sm text-muted">Nobody yet.</p>}
              <ul>
                {people.map((m) => (
                  <li key={m.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 py-2.5">
                    <div className="min-w-40 flex-1">
                      {p.myRole !== "member" && m.id !== me.id ? (
                        <Link to={`${portal.base}/people/${m.id}`} className={textLink}>
                          {m.name}
                        </Link>
                      ) : (
                        <span className="font-semibold">{m.name}</span>
                      )}
                      <p className="text-xs text-muted">{[g.role === "mentor" && (m.role === "student" ? "Student mentor" : "Staff mentor"), m.isMentor && "Also the student mentor", ![g.title.toLowerCase(), g.role, "staff mentor"].includes(m.memberRole.toLowerCase()) && m.memberRole].filter(Boolean).join(", ")}</p>
                    </div>
                    {m.role === "student" && <ProfileLinks github={m.github} linkedin={m.linkedin} name={m.name} />}
                    {m.status !== "active" && <Pill tone="warn">Deactivated</Pill>}
                    {m.tasks !== undefined && (
                      <p className="text-xs text-muted">
                        {m.approvedTasks} of {m.tasks} tasks approved
                        {!!m.overdueTasks && <span className="font-semibold text-danger">, {m.overdueTasks} late</span>}
                      </p>
                    )}
                    {!editable && promotes && m.role === "student" && (
                      <Button size="sm" variant="secondary" disabled={busy} onClick={() => change(m, g.role === "lead" ? "member" : "lead")}>
                        {g.role === "lead" ? "Make a member" : "Make team lead"}
                      </Button>
                    )}
                    {editable && (
                      <div className="flex flex-wrap items-center gap-2">
                        {m.role === "student" && m.teamRole !== "mentor" && (
                          <label className="flex items-center gap-2 text-xs">
                            <input type="checkbox" className="size-4 accent-[var(--color-ocean)]" checked={m.isMentor} disabled={busy} onChange={(e) => void run(() => put(m, { teamRole: m.teamRole, isMentor: e.target.checked }), `${m.name}: ${e.target.checked ? "student mentor" : "no longer student mentor"}`)} />
                            Student mentor
                          </label>
                        )}
                        {m.role === "student" && (
                          <Select aria-label={`Role of ${m.name}`} value={m.teamRole} disabled={busy} onChange={(e) => change(m, e.target.value as TeamRole)} className="h-9 w-36 text-sm">
                            <option value="member">Member</option>
                            <option value="lead">Team lead</option>
                            <option value="mentor">Mentor only</option>
                          </Select>
                        )}
                        <IconButton label={`Remove ${m.name}`} onClick={() => setRemoving(m)}>
                          <Trash2 />
                        </IconButton>
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
      {promoting && (
        <FormDialog
          title={`Make ${promoting.name} the team lead?`}
          description={`They get the Team Lead tab with their usual login.${lead ? ` ${lead.name} becomes a member.` : ""}`}
          submitLabel="Make team lead"
          done={`${promoting.name} leads this project`}
          onClose={() => setPromoting(null)}
          onSubmit={() => put(promoting, { teamRole: "lead" })}
        />
      )}
      {adding && <MemberDialog project={p} teamRole={adding} onClose={() => setAdding(null)} />}
      {removing && (
        <FormDialog
          title={`Remove ${removing.name}?`}
          description="Their finished work stays on record. They will no longer see this project."
          submitLabel="Remove"
          danger
          done="Removed from the project"
          onClose={() => setRemoving(null)}
          onSubmit={() => save("DELETE", `/projects/${p.id}/members/${removing.id}`)}
        />
      )}
    </Panel>
  );
}

function Plan({ p, editable }: { p: ProjectDetail; editable: boolean }) {
  const worksHere = p.works;
  const [stone, setStone] = useState<MilestoneRow | "new" | null>(null);
  const [output, setOutput] = useState<DeliverableRow | "new" | null>(null);
  const [handIn, setHandIn] = useState(false);
  const [removing, setRemoving] = useState<{ path: string; title: string } | null>(null);
  return (
    <div className="grid items-start gap-6 lg:grid-cols-2">
      <Panel
        title="Milestones"
        action={
          editable && (
            <Button size="sm" variant="secondary" onClick={() => setStone("new")}>
              <Plus aria-hidden /> Add milestone
            </Button>
          )
        }
      >
        {p.milestoneList.length === 0 && <p className="text-sm text-muted">No milestones yet.</p>}
        <ul className="space-y-5">
          {p.milestoneList.map((m) => (
            <li key={m.id}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-semibold">{m.title}</p>
                  <p className="text-xs text-muted">
                    {formatDate(m.dueDate)}
                    {!m.reached && `, ${dueLabel(m.dueDate).toLowerCase()}`} · {m.approved} of {m.tasks} tasks approved
                  </p>
                </div>
                <div className="flex shrink-0 items-center">
                  {m.reached && <Pill tone="done">Reached</Pill>}
                  {editable && (
                    <>
                      <IconButton label={`Edit ${m.title}`} onClick={() => setStone(m)}>
                        <Pencil />
                      </IconButton>
                      <IconButton label={`Delete ${m.title}`} onClick={() => setRemoving({ path: `/projects/${p.id}/milestones/${m.id}`, title: m.title })}>
                        <Trash2 />
                      </IconButton>
                    </>
                  )}
                </div>
              </div>
              <ProgressBar value={m.progress} label={`${m.title} progress`} className="mt-2" />
            </li>
          ))}
        </ul>
      </Panel>
      <Panel
        title="Deliverables"
        action={
          <div className="flex flex-wrap justify-end gap-2">
            {worksHere && p.pendingDeliverables > 0 && p.status !== "Archived" && (
              <Button size="sm" variant={editable ? "ghost" : "secondary"} onClick={() => setHandIn(true)}>
                Submit one
              </Button>
            )}
            {editable && (
              <Button size="sm" variant="secondary" onClick={() => setOutput("new")}>
                <Plus aria-hidden /> Add deliverable
              </Button>
            )}
          </div>
        }
      >
        {p.deliverableList.length === 0 && <p className="text-sm text-muted">No deliverables yet.</p>}
        <ul className="divide-y divide-line">
          {p.deliverableList.map((d) => (
            <li key={d.id} className="flex items-start justify-between gap-3 py-3 first:pt-0 last:pb-0">
              <div>
                <p className="font-semibold">{d.title}</p>
                {d.description && <Prose className="text-muted">{d.description}</Prose>}
                <p className="text-xs text-muted">Due {formatDate(d.dueDate)}</p>
              </div>
              <div className="flex shrink-0 items-center">
                <DeliverableBadge value={d.state} />
                {editable && (
                  <>
                    <IconButton label={`Edit ${d.title}`} onClick={() => setOutput(d)}>
                      <Pencil />
                    </IconButton>
                    {d.state !== "approved" && (
                      <IconButton label={`Delete ${d.title}`} onClick={() => setRemoving({ path: `/projects/${p.id}/deliverables/${d.id}`, title: d.title })}>
                        <Trash2 />
                      </IconButton>
                    )}
                  </>
                )}
              </div>
            </li>
          ))}
        </ul>
      </Panel>
      {stone && <MilestoneDialog projectId={p.id} row={stone === "new" ? undefined : stone} onClose={() => setStone(null)} />}
      {output && <DeliverableDialog projectId={p.id} row={output === "new" ? undefined : output} onClose={() => setOutput(null)} />}
      {handIn && <DocumentDialog projectId={p.id} onClose={() => setHandIn(false)} />}
      {removing && (
        <FormDialog
          title={`Delete “${removing.title}”?`}
          description="Tasks and documents linked to it are kept."
          submitLabel="Delete"
          danger
          done="Deleted"
          onClose={() => setRemoving(null)}
          onSubmit={() => save("DELETE", removing.path)}
        />
      )}
    </div>
  );
}

/** A tab that loads its own list, with one button to add to it. */
function ListTab<T>({ path, add, children }: { path: string; add?: { label: string; dialog: (close: () => void) => ReactNode }; children: (rows: T) => ReactNode }) {
  const state = useData<T>(path);
  const [open, setOpen] = useState(false);
  return (
    <>
      {add && (
        <div className="mb-5 flex justify-end">
          <Button size="sm" onClick={() => setOpen(true)}>
            <Plus aria-hidden /> {add.label}
          </Button>
        </div>
      )}
      <Query state={state}>{children}</Query>
      {open && add?.dialog(() => setOpen(false))}
    </>
  );
}

function Timeline({ p }: { p: ProjectDetail }) {
  const full = p.myRole !== "member";
  const rows: GanttRow[] = [
    {
      id: "project",
      label: "Project",
      note: `${p.progress}% verified`,
      start: p.startDate,
      end: p.endDate ?? undefined,
      progress: p.progress,
      points: [
        ...p.milestoneList.map((m) => ({ id: m.id, date: m.dueDate, label: m.title, done: m.reached })),
        ...p.deliverableList.map((d) => ({ id: d.id, date: d.dueDate, label: d.title, done: d.state === "approved" })),
      ],
    },
    ...p.taskList.map((t): GanttRow => {
      const begin = t.createdAt.slice(0, 10);
      return {
        id: t.id,
        label: t.title,
        note: full ? t.student.name : undefined,
        to: `${portal.base}/tasks/${t.id}`,
        start: begin < t.dueDate ? begin : t.dueDate,
        end: t.dueDate,
        progress: t.progress,
        tone: t.status === "approved" ? "done" : t.late ? "late" : "main",
      };
    }),
  ];
  return (
    <Panel title="Milestones, deliverables and tasks">
      <Gantt rows={rows} caption={`Timeline of ${p.title}`} />
      <p className="mt-3 text-xs text-muted">The filled part of a task is the progress its student reported. Only approved work counts towards the project.</p>
    </Panel>
  );
}

function Activity({ id }: { id: string }) {
  const state = useData<{ id: string; actor: string; text: string; at: string }[]>(`/projects/${id}/activity`);
  return (
    <Query state={state}>
      {(rows) => (
        <Panel title="Activity">
          {rows.length === 0 && <p className="text-sm text-muted">Nothing recorded yet.</p>}
          <ol className="relative space-y-4 border-l border-line pl-5">
            {rows.map((a) => (
              <li key={a.id} className="relative">
                <span className="absolute top-1.5 -left-[1.55rem] size-2.5 rounded-full bg-ocean-dark" aria-hidden />
                <p className="text-sm">{a.text}</p>
                <p className="text-xs text-muted">
                  {a.actor} · {timeAgo(a.at)}
                </p>
              </li>
            ))}
          </ol>
        </Panel>
      )}
    </Query>
  );
}

function ManageButtons({ p }: { p: ProjectDetail }) {
  const { busy, error, run } = useAction();
  const [dialog, setDialog] = useState<"edit" | "complete" | null>(null);
  const archived = p.status === "Archived";
  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2">
        {!archived && (
          <Button size="sm" variant="secondary" onClick={() => setDialog("edit")}>
            Edit
          </Button>
        )}
        {p.status === "Planning" && (
          <Button size="sm" variant="secondary" disabled={busy} onClick={() => void run(() => save("PATCH", `/projects/${p.id}`, { status: "Active" }), "Project is active")}>
            Set active
          </Button>
        )}
        {p.status === "Active" && (
          <Button size="sm" variant="secondary" onClick={() => setDialog("complete")}>
            Complete
          </Button>
        )}
        {p.status === "Completed" && (
          <Button size="sm" variant="secondary" disabled={busy} onClick={() => void run(() => save("PATCH", `/projects/${p.id}`, { status: "Active" }), "Project reopened")}>
            Reopen
          </Button>
        )}
        <Button size="sm" variant="ghost" disabled={busy} onClick={() => void run(() => save("POST", `/projects/${p.id}/archive`, { archived: !archived }), archived ? "Project restored" : "Project archived")}>
          {archived ? "Restore" : "Archive"}
        </Button>
      </div>
      <FormError error={error} />
      {dialog === "edit" && <ProjectDialog project={p} onClose={() => setDialog(null)} />}
      {dialog === "complete" && (
        <FormDialog
          title="Complete this project"
          description="Every task and deliverable must be approved first."
          submitLabel="Complete project"
          done="Project completed"
          onClose={() => setDialog(null)}
          onSubmit={(f) => save("POST", `/projects/${p.id}/complete`, { finalEvaluation: text(f, "finalEvaluation") })}
        >
          <Field id="c-eval" label="Final evaluation">
            <Textarea id="c-eval" name="finalEvaluation" required minLength={10} maxLength={4000} />
          </Field>
        </FormDialog>
      )}
    </div>
  );
}

const records = [
  { value: "documents", label: "Documents" },
  { value: "reports", label: "Project reports" },
  { value: "blockers", label: "Blockers" },
  { value: "meetings", label: "Meetings" },
  { value: "activity", label: "Activity" },
] as const;

/** Everything on file for the project, one list at a time. */
function Records({ p }: { p: ProjectDetail }) {
  const [show, setShow] = useState<(typeof records)[number]["value"]>("documents");
  const open = p.status !== "Archived";
  const worksHere = p.works;
  const q = `?project_id=${encodeURIComponent(p.id)}`;
  return (
    <>
      <div className="mb-5">
        <Segmented label="Records" value={show} options={[...records]} onChange={setShow} />
      </div>
      {show === "documents" && (
        <ListTab<DocumentRow[]> key="d" path={`/documents${q}`} add={worksHere && open ? { label: "Submit a document", dialog: (close) => <DocumentDialog projectId={p.id} onClose={close} /> } : undefined}>
          {(rows) => <Documents documents={rows} showProject={false} />}
        </ListTab>
      )}
      {show === "reports" && (
        <ListTab<ProjectReport[]> key="r" path={`/project-reports${q}`}>
          {(rows) => <ProjectReports reports={rows} showProject={false} />}
        </ListTab>
      )}
      {show === "blockers" && (
        <ListTab<IssueRow[]> key="b" path={`/issues${q}`} add={p.myRole !== "admin" && open ? { label: "Report", dialog: (close) => <IssueDialog projectId={p.id} onClose={close} /> } : undefined}>
          {(rows) => <Issues issues={rows} showProject={false} readOnly={!open} />}
        </ListTab>
      )}
      {show === "meetings" && (
        <ListTab<MeetingRow[]> key="m" path={`/meetings${q}`} add={p.myRole !== "member" && open ? { label: "Add a meeting", dialog: (close) => <MeetingDialog projectId={p.id} onClose={close} /> } : undefined}>
          {(rows) => <Meetings meetings={rows} showProject={false} readOnly={!open} />}
        </ListTab>
      )}
      {show === "activity" && <Activity id={p.id} />}
    </>
  );
}

function Body({ p }: { p: ProjectDetail }) {
  const [params, setParams] = useSearchParams();
  const tab: TabId = tabs.find(([id]) => id === params.get("tab"))?.[0] ?? "overview";
  const archived = p.status === "Archived";
  const full = p.myRole !== "member";
  const editable = full && !archived;
  return (
    <PortalPage
      title={p.title}
      subtitle={
        <div className="space-y-2">
          {p.summary && <p>{p.summary}</p>}
          <p className="flex flex-wrap items-center gap-2">
            <HealthBadge value={p.health} />
            {p.myRole && p.myRole !== "admin" && <Pill tone="info">{p.myRole === "lead" ? "You lead this project" : p.myRole === "mentor" ? (p.works ? "You lead and mentor this project" : "You mentor this project") : "You are a member"}</Pill>}
            {p.endDate && p.health !== "completed" && !archived && <span className="text-sm">{dueLabel(p.endDate).replace("Due", "Ends")}</span>}
          </p>
        </div>
      }
      actions={p.myRole === "admin" && <ManageButtons p={p} />}
    >
      <nav aria-label="Project sections" className="mb-6 overflow-x-auto border-b border-line">
        <ul className="flex min-w-max gap-1">
          {tabs.map(([id, label]) => (
            <li key={id}>
              <button
                type="button"
                aria-current={tab === id ? "page" : undefined}
                onClick={() => setParams(id === "overview" ? {} : { tab: id }, { replace: true })}
                className={cn("-mb-px border-b-2 px-3.5 py-2.5 text-sm font-semibold transition-colors", tab === id ? "border-ocean text-ocean" : "border-transparent text-muted hover:text-ink")}
              >
                {label}
              </button>
            </li>
          ))}
        </ul>
      </nav>
      {archived && <p className="mb-6 rounded-control bg-frost px-4 py-3 text-sm">This project is archived. You can read everything, but nothing can be changed.</p>}
      {tab === "overview" && <Overview p={p} />}
      {tab === "plan" && (
        <div className="space-y-6">
          <Plan p={p} editable={editable} />
          <Timeline p={p} />
        </div>
      )}
      {tab === "tasks" && <TasksTab p={p} editable={editable && p.status !== "Completed"} />}
      {tab === "weekly" && <WeeklyTab projectId={p.id} startDate={addDays(p.startDate, -7)} editable={editable} archived={archived} full={full} writes={p.works} />}
      {tab === "records" && <Records p={p} />}
    </PortalPage>
  );
}

function TasksTab({ p, editable }: { p: ProjectDetail; editable: boolean }) {
  const [adding, setAdding] = useState(false);
  return (
    <>
      {editable && (
        <div className="mb-5 flex justify-end">
          <Button size="sm" onClick={() => setAdding(true)}>
            <Plus aria-hidden /> New task
          </Button>
        </div>
      )}
      <Board tasks={p.taskList} showProject={false} />
      {adding && <TaskDialog projectId={p.id} onClose={() => setAdding(false)} />}
    </>
  );
}

/** A student mentor keeps the projects they mentor and the ones they work in on separate pages. */
const listPath = (role: ProjectDetail["myRole"] | undefined) => (portal.id === "mentor" && (role === "member" || role === "lead") ? "/my/projects" : `${portal.base}/projects`);

/** Everything about one project; what can be changed depends on the role. */
export default function ProjectPage() {
  const { projectId = "" } = useParams();
  const state = useData<ProjectDetail>(`/projects/${encodeURIComponent(projectId)}`);
  return (
    <div className="mx-auto max-w-7xl">
      <BackLink to={listPath(state.data?.myRole)}>All projects</BackLink>
      <Query state={state} label="Loading project">
        {(p) => <Body p={p} />}
      </Query>
    </div>
  );
}
