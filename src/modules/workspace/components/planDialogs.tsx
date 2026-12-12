import { useState } from "react";
import { Field, Input, Select, Textarea } from "@/components/ui/input";
import { daysFromToday, todayISO } from "@/modules/student/services/dates";
import { save, useData } from "../api";
import { withScope } from "../scope";
import type { AvailableStudent, DeliverableRow, MilestoneRow, PersonRow, ProjectDetail, ProjectRow, Scope, TaskRow, TeamRole, WeekPlan } from "../types";
import { FormDialog } from "./FormDialog";
import { lines, orNull, text } from "./formData";
import { WorkloadBadge } from "./ui";

type Close = { onClose: () => void };

export function ProjectDialog({ project, onClose, onSaved }: Close & { project?: ProjectDetail; onSaved?: (p: ProjectDetail) => void }) {
  return (
    <FormDialog
      title={project ? "Edit project" : "New project"}
      submitLabel={project ? "Save project" : "Create project"}
      done={project ? "Project saved" : "Project created"}
      onClose={onClose}
      onSubmit={async (f) => {
        const body = {
          title: text(f, "title"),
          summary: text(f, "summary"),
          description: text(f, "description"),
          objectives: lines(f, "objectives"),
          startDate: text(f, "startDate"),
          endDate: orNull(f, "endDate"),
          repoUrl: text(f, "repoUrl"),
        };
        onSaved?.(project ? await save<ProjectDetail>("PATCH", `/projects/${project.id}`, body) : await save<ProjectDetail>("POST", "/projects", body));
      }}
    >
      <Field id="p-title" label="Title">
        <Input id="p-title" name="title" required minLength={3} maxLength={200} defaultValue={project?.title} />
      </Field>
      <Field id="p-summary" label="Short summary">
        <Input id="p-summary" name="summary" maxLength={300} defaultValue={project?.summary} />
      </Field>
      <Field id="p-desc" label="Scope">
        <Textarea id="p-desc" name="description" className="min-h-20" maxLength={4000} defaultValue={project?.description} />
      </Field>
      <Field id="p-obj" label="Objectives" hint="One per line">
        <Textarea id="p-obj" name="objectives" className="min-h-20" defaultValue={project?.objectives.join("\n")} />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="p-start" label="Start date">
          <Input id="p-start" name="startDate" type="date" required defaultValue={project?.startDate ?? todayISO()} />
        </Field>
        <Field id="p-end" label="End date">
          <Input id="p-end" name="endDate" type="date" defaultValue={project?.endDate ?? ""} />
        </Field>
      </div>
      <Field id="p-repo" label="GitHub repository" hint="Optional. For example https://github.com/team/project">
        <Input id="p-repo" name="repoUrl" type="url" defaultValue={project?.repoUrl} />
      </Field>
    </FormDialog>
  );
}

export function MilestoneDialog({ projectId, row, onClose }: Close & { projectId: string; row?: MilestoneRow }) {
  return (
    <FormDialog
      title={row ? "Edit milestone" : "Add milestone"}
      submitLabel="Save milestone"
      done="Milestone saved"
      onClose={onClose}
      onSubmit={(f) => save(row ? "PUT" : "POST", `/projects/${projectId}/milestones${row ? `/${row.id}` : ""}`, { title: text(f, "title"), dueDate: text(f, "dueDate") })}
    >
      <Field id="m-title" label="Milestone">
        <Input id="m-title" name="title" required minLength={3} maxLength={200} defaultValue={row?.title} />
      </Field>
      <Field id="m-due" label="Due date">
        <Input id="m-due" name="dueDate" type="date" required defaultValue={row?.dueDate ?? daysFromToday(14)} />
      </Field>
    </FormDialog>
  );
}

export function DeliverableDialog({ projectId, row, onClose }: Close & { projectId: string; row?: DeliverableRow }) {
  return (
    <FormDialog
      title={row ? "Edit deliverable" : "Add deliverable"}
      description="A deliverable is approved when the mentor approves a document handed in for it."
      submitLabel="Save deliverable"
      done="Deliverable saved"
      onClose={onClose}
      onSubmit={(f) =>
        save(row ? "PUT" : "POST", `/projects/${projectId}/deliverables${row ? `/${row.id}` : ""}`, { title: text(f, "title"), description: text(f, "description"), dueDate: text(f, "dueDate") })
      }
    >
      <Field id="d-title" label="Deliverable">
        <Input id="d-title" name="title" required minLength={3} maxLength={200} defaultValue={row?.title} />
      </Field>
      <Field id="d-desc" label="What it must contain">
        <Textarea id="d-desc" name="description" className="min-h-20" maxLength={4000} defaultValue={row?.description} />
      </Field>
      <Field id="d-due" label="Due date">
        <Input id="d-due" name="dueDate" type="date" required defaultValue={row?.dueDate ?? daysFromToday(14)} />
      </Field>
    </FormDialog>
  );
}

export function WeekPlanDialog({ projectId, weekStart, plan, onClose }: Close & { projectId: string; weekStart: string; plan: WeekPlan | null }) {
  return (
    <FormDialog
      title={plan ? "Edit weekly plan" : "Plan the week"}
      submitLabel="Save plan"
      done="Weekly plan saved"
      onClose={onClose}
      onSubmit={(f) => save("PUT", `/projects/${projectId}/weeks`, { weekStart, objectives: lines(f, "objectives"), expectedOutcome: text(f, "expectedOutcome") })}
    >
      <Field id="w-obj" label="Objectives" hint="One per line">
        <Textarea id="w-obj" name="objectives" required defaultValue={plan?.objectives.join("\n")} />
      </Field>
      <Field id="w-out" label="Expected outcome">
        <Textarea id="w-out" name="expectedOutcome" className="min-h-20" maxLength={4000} defaultValue={plan?.expectedOutcome} />
      </Field>
    </FormDialog>
  );
}

function TaskFields({ task, milestones, daily = false }: { task?: TaskRow & { description?: string }; milestones: MilestoneRow[]; daily?: boolean }) {
  return (
    <>
      <Field id="t-title" label="Task">
        <Input id="t-title" name="title" required minLength={3} maxLength={200} defaultValue={task?.title} />
      </Field>
      <Field id="t-desc" label="What to do">
        <Textarea id="t-desc" name="description" className="min-h-20" maxLength={4000} defaultValue={task?.description} />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="t-due" label="Due date">
          <Input id="t-due" name="dueDate" type="date" required defaultValue={task?.dueDate ?? daysFromToday(daily ? 0 : 7)} />
        </Field>
        <Field id="t-prio" label="Priority">
          <Select id="t-prio" name="priority" defaultValue={task?.priority ?? "medium"}>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </Select>
        </Field>
      </div>
      <Field id="t-ms" label="Milestone">
        <Select id="t-ms" name="milestoneId" key={milestones.map((m) => m.id).join()} defaultValue={task?.milestoneId ?? ""}>
          <option value="">No milestone</option>
          {milestones.map((m) => (
            <option key={m.id} value={m.id}>
              {m.title}
            </option>
          ))}
        </Select>
      </Field>
    </>
  );
}

const taskBody = (f: FormData) => ({ title: text(f, "title"), description: text(f, "description"), dueDate: text(f, "dueDate"), priority: text(f, "priority"), milestoneId: orNull(f, "milestoneId") });

/**
 * Assign one task to one student, or the same task to several (a group task).
 * `studentIds` are ticked already, and `daily` makes it due today.
 * `only` limits the project choice, for example to one student's projects.
 */
export function TaskDialog({ projectId, studentIds: chosen = [], daily = false, scope = "", only, onClose }: Close & { projectId?: string; studentIds?: string[]; daily?: boolean; scope?: Scope; only?: string[] }) {
  const projects = useData<ProjectRow[]>(projectId ? null : withScope("/projects", scope));
  const choices = (projects.data ?? []).filter((p) => (p.status === "Active" || p.status === "Planning") && p.myRole !== "member" && (!only || only.includes(p.id)));
  const [picked, setPicked] = useState("");
  const id = projectId ?? (picked || choices[0]?.id);
  const project = useData<ProjectDetail>(id ? `/projects/${id}` : null).data;
  const students = project?.team.filter((m) => m.teamRole !== "mentor" && m.status === "active") ?? [];

  return (
    <FormDialog
      title="New task"
      description="Choose several students to make a group task. Each student's work is reviewed on its own."
      submitLabel="Assign task"
      done="Task assigned"
      onClose={onClose}
      onSubmit={async (f) => {
        const studentIds = f.getAll("students").map(String);
        if (studentIds.length === 0) throw new Error("Choose at least one student");
        await save("POST", "/tasks", { projectId: id, studentIds, ...taskBody(f) });
      }}
    >
      {!projectId && (
        <Field id="t-project" label="Project">
          <Select id="t-project" value={id ?? ""} onChange={(e) => setPicked(e.target.value)}>
            {choices.map((p) => (
              <option key={p.id} value={p.id}>
                {p.title}
              </option>
            ))}
          </Select>
        </Field>
      )}
      <TaskFields milestones={project?.milestoneList ?? []} daily={daily} />
      <fieldset>
        <legend className="text-sm font-medium">Students</legend>
        {project && students.length === 0 && <p className="mt-1 text-sm text-muted">This project has no active students yet. An admin adds people to a project.</p>}
        <div key={id} className="mt-2 grid gap-1.5 sm:grid-cols-2">
          {students.map((s) => (
            <label key={s.id} className="flex items-center gap-2.5 rounded-control border border-line px-3 py-2 text-sm">
              <input type="checkbox" name="students" value={s.id} defaultChecked={chosen.includes(s.id)} className="size-4 accent-[var(--color-ocean)]" /> {s.name}
            </label>
          ))}
        </div>
      </fieldset>
    </FormDialog>
  );
}

/** `admin` can also set the status directly. */
export function TaskEditDialog({ task, admin = false, onClose }: Close & { task: TaskRow & { description: string }; admin?: boolean }) {
  const project = useData<ProjectDetail>(`/projects/${task.projectId}`).data;
  return (
    <FormDialog title="Edit task" submitLabel="Save task" done="Task saved" onClose={onClose} onSubmit={(f) => save("PATCH", `/tasks/${task.id}`, { ...taskBody(f), ...(admin && text(f, "status") && { status: text(f, "status") }) })}>
      <TaskFields task={task} milestones={project?.milestoneList ?? []} />
      {admin && (
        <Field id="t-status" label="Status" hint="Only admins can set this directly">
          <Select id="t-status" name="status" defaultValue="">
            <option value="">Leave as it is</option>
            <option value="assigned">Assigned</option>
            <option value="in_progress">In progress</option>
            <option value="submitted">Submitted, waiting for the mentor</option>
            <option value="needs_changes">Needs changes</option>
            <option value="blocked">Blocked</option>
            <option value="approved">Approved</option>
          </Select>
        </Field>
      )}
    </FormDialog>
  );
}

const roleWords: Record<TeamRole, string> = { member: "member", lead: "team lead", mentor: "mentor" };

/** Admins add a student as a member, lead or mentor, or a staff member as a mentor. Least busy students come first. */
export function MemberDialog({ project, teamRole, onClose }: Close & { project: ProjectDetail; teamRole: TeamRole }) {
  const students = useData<AvailableStudent[]>("/people/available");
  const people = useData<PersonRow[]>(teamRole === "mentor" ? "/people" : null);
  const [find, setFind] = useState("");
  const here = new Map(project.team.map((m) => [m.id, m.teamRole]));
  const needle = find.trim().toLowerCase();
  const staff = (people.data ?? []).filter((p) => p.role !== "student" && p.status === "active").map((p) => ({ ...p, note: ["Staff mentor", p.department], workload: null }));
  const pool = [...staff, ...(students.data ?? []).map((s) => ({ ...s, note: [s.department, ...s.skills] })).sort((a, b) => a.openTasks - b.openTasks)];
  const list = pool.filter((p) => here.get(p.id) !== teamRole && (!needle || [p.name, ...p.note].some((x) => x.toLowerCase().includes(needle))));
  const word = roleWords[teamRole];

  return (
    <FormDialog
      title={`Add a ${word}`}
      description={teamRole === "mentor" ? "Choose a staff mentor, or a student who will mentor this project." : undefined}
      submitLabel={`Add ${word}`}
      done="Team updated"
      onClose={onClose}
      onSubmit={async (f) => {
        const userId = text(f, "userId");
        if (!userId) throw new Error("Choose a person");
        await save("POST", `/projects/${project.id}/members`, { userId, teamRole, memberRole: text(f, "memberRole") });
      }}
    >
      <Field id="mem-skill" label="Find by name or skill">
        <Input id="mem-skill" value={find} onChange={(e) => setFind(e.target.value)} placeholder="For example Python" />
      </Field>
      <fieldset>
        <legend className="sr-only">Choose a person</legend>
        <div className="max-h-64 space-y-1.5 overflow-y-auto">
          {students.data && list.length === 0 && <p className="text-sm text-muted">Nobody matches.</p>}
          {list.map((p) => (
            <label key={p.id} className="flex cursor-pointer items-start gap-3 rounded-control border border-line p-3 text-sm has-checked:border-ocean has-checked:bg-frost/60">
              <input type="radio" name="userId" value={p.id} className="mt-1 accent-[var(--color-ocean)]" />
              <span className="min-w-0 flex-1">
                <span className="block font-semibold">{p.name}</span>
                <span className="block text-xs text-muted">{[here.has(p.id) ? `Now a ${roleWords[here.get(p.id)!]} here` : "", ...p.note].filter(Boolean).join(" · ")}</span>
              </span>
              {p.workload && <WorkloadBadge value={p.workload} />}
            </label>
          ))}
        </div>
      </fieldset>
      <Field id="mem-role" label="What they do in this project" hint="Optional. For example Data collection">
        <Input id="mem-role" name="memberRole" maxLength={120} />
      </Field>
    </FormDialog>
  );
}
