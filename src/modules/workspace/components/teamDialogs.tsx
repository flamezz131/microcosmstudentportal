import { Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Field, Input, Select, Textarea } from "@/components/ui/input";
import { useMe } from "@/portals/me";
import { EvidenceInput } from "@/modules/student/components/EvidenceInput";
import { useEvidence } from "@/modules/student/components/useEvidence";
import { addDays, todayISO, weekStart } from "@/modules/student/services/dates";
import { save, useData } from "../api";
import type { DocumentRow, IssueRow, MeetingRow, ProjectDetail, ProjectRow, Scope, TaskRow } from "../types";
import { withScope } from "../scope";
import { FormDialog } from "./FormDialog";
import { orNull, text } from "./formData";

type Close = { onClose: () => void };

/** The project picker used by dialogs that can be opened outside a project. */
function useProjectChoice(fixed?: string, scope: Scope = "") {
  const projects = useData<ProjectRow[]>(fixed ? null : withScope("/projects", scope));
  const [picked, setPicked] = useState("");
  const open = (projects.data ?? []).filter((p) => p.status !== "Archived");
  const id = fixed ?? (picked || open[0]?.id || "");
  const field = fixed ? null : (
    <Field id="x-project" label="Project">
      <Select id="x-project" value={id} onChange={(e) => setPicked(e.target.value)} required>
        {open.map((p) => (
          <option key={p.id} value={p.id}>
            {p.title}
          </option>
        ))}
      </Select>
    </Field>
  );
  return { id, field };
}

export function IssueDialog({ projectId, scope = "", onClose }: Close & { projectId?: string; scope?: Scope }) {
  const me = useMe();
  const guiding = scope === "mentor";
  const { id, field } = useProjectChoice(projectId, scope);
  const tasks = useData<TaskRow[]>(id ? `/tasks?project_id=${encodeURIComponent(id)}` : null).data ?? [];
  return (
    <FormDialog
      title="Report a blocker or risk"
      submitLabel="Report"
      done="Reported"
      onClose={onClose}
      onSubmit={(f) =>
        save("POST", "/issues", { projectId: id, taskId: orNull(f, "taskId"), kind: text(f, "kind"), title: text(f, "title"), description: text(f, "description"), severity: text(f, "severity") })
      }
    >
      {field}
      <Field id="i-title" label="What is the problem?">
        <Input id="i-title" name="title" required minLength={3} maxLength={200} />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="i-kind" label="Type">
          <Select id="i-kind" name="kind" defaultValue={guiding ? "risk" : "blocker"}>
            <option value="blocker">Technical blocker</option>
            <option value="dependency">Waiting on someone</option>
            <option value="risk">Technical risk</option>
          </Select>
        </Field>
        <Field id="i-sev" label="Severity">
          <Select id="i-sev" name="severity" defaultValue="medium">
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </Select>
        </Field>
      </div>
      <Field id="i-task" label="Related task">
        <Select id="i-task" name="taskId" key={id} defaultValue="">
          <option value="">No specific task</option>
          {tasks
            .filter((t) => t.status !== "approved")
            .map((t) => (
              <option key={t.id} value={t.id}>
                {t.student.id === me.id ? t.title : `${t.title} (${t.student.name})`}
              </option>
            ))}
        </Select>
      </Field>
      <Field id="i-desc" label="Details" hint="What you tried, and what you need">
        <Textarea id="i-desc" name="description" className="min-h-20" maxLength={4000} />
      </Field>
    </FormDialog>
  );
}

export function ResolveDialog({ issue, onClose }: Close & { issue: IssueRow }) {
  return (
    <FormDialog
      title="Mark as resolved"
      description={issue.title}
      submitLabel="Mark resolved"
      done="Marked as resolved"
      onClose={onClose}
      onSubmit={(f) => save("PATCH", `/issues/${issue.id}`, { action: "resolve", resolution: text(f, "resolution") })}
    >
      <Field id="r-text" label="How was it resolved?">
        <Textarea id="r-text" name="resolution" required minLength={5} className="min-h-20" />
      </Field>
    </FormDialog>
  );
}

/** A UTC timestamp as the local value a datetime-local input needs. */
const localInput = (d: Date) => new Date(d.getTime() - d.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);

export function MeetingDialog({ projectId, row, scope = "", onClose }: Close & { projectId?: string; row?: MeetingRow; scope?: Scope }) {
  const { id, field } = useProjectChoice(row?.projectId ?? projectId, scope);
  const project = useData<ProjectDetail>(id ? `/projects/${id}` : null).data;
  const team = project?.team ?? [];
  const mentors = project?.myRole === "mentor";
  const [picked, setKind] = useState<MeetingRow["kind"] | null>(null);
  const kind = row?.kind ?? (mentors ? (picked ?? "mentoring") : "meeting");
  const [startsAt, setStartsAt] = useState(() => localInput(row ? new Date(row.startsAt) : new Date()));
  const [items, setItems] = useState(() => (row?.actionItems ?? []).map((a) => ({ ...a, key: a.id })));
  const add = () => setItems((all) => [...all, { key: crypto.randomUUID(), id: "", text: "", ownerId: null, owner: null, dueDate: null, done: false, canTick: true }]);
  const change = (key: string, patch: Partial<(typeof items)[number]>) => setItems((all) => all.map((x) => (x.key === key ? { ...x, ...patch } : x)));

  return (
    <FormDialog
      title={row ? "Edit record" : kind === "mentoring" ? "Record a mentoring session" : "Add a meeting"}
      submitLabel="Save"
      done="Saved"
      onClose={onClose}
      onSubmit={(f) =>
        save(row ? "PUT" : "POST", row ? `/meetings/${row.id}` : "/meetings", {
          projectId: id,
          kind,
          title: text(f, "title"),
          startsAt: new Date(startsAt).toISOString(),
          location: text(f, "location"),
          minutes: text(f, "minutes"),
          actionItems: items.filter((a) => a.text.trim()).map((a) => ({ id: a.id || null, text: a.text, ownerId: a.ownerId || null, dueDate: a.dueDate || null, done: a.done })),
        })
      }
    >
      {field}
      {mentors && !row && (
        <Field id="g-kind" label="Type">
          <Select id="g-kind" value={kind} onChange={(e) => setKind(e.target.value as MeetingRow["kind"])}>
            <option value="mentoring">Mentoring session</option>
            <option value="meeting">Project meeting</option>
          </Select>
        </Field>
      )}
      <Field id="g-title" label="Title">
        <Input id="g-title" name="title" required minLength={3} maxLength={200} defaultValue={row?.title} />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="g-at" label="Date and time">
          <Input id="g-at" type="datetime-local" required value={startsAt} onChange={(e) => setStartsAt(e.target.value)} />
        </Field>
        <Field id="g-loc" label="Place or link">
          <Input id="g-loc" name="location" maxLength={300} defaultValue={row?.location} />
        </Field>
      </div>
      <Field id="g-min" label={kind === "mentoring" ? "Discussion and suggestions" : "Minutes"} hint="You can add these after the meeting">
        <Textarea id="g-min" name="minutes" className="min-h-24" maxLength={10000} defaultValue={row?.minutes} />
      </Field>
      <fieldset className="space-y-3">
        <legend className="text-sm font-medium">Action items</legend>
        {items.map((a) => (
          <div key={a.key} className="space-y-2 rounded-control border border-line p-3">
            <div className="flex gap-2">
              <Input aria-label="Action" value={a.text} maxLength={300} onChange={(e) => change(a.key, { text: e.target.value })} placeholder="What needs to be done" />
              <Button variant="ghost" size="icon" aria-label="Remove action item" onClick={() => setItems((all) => all.filter((x) => x.key !== a.key))}>
                <Trash2 aria-hidden />
              </Button>
            </div>
            <div className="grid gap-2 sm:grid-cols-2">
              <Select aria-label="Owner" value={a.ownerId ?? ""} onChange={(e) => change(a.key, { ownerId: e.target.value })}>
                <option value="">No owner</option>
                {team.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </Select>
              <Input aria-label="Due date" type="date" value={a.dueDate ?? ""} onChange={(e) => change(a.key, { dueDate: e.target.value })} />
            </div>
          </div>
        ))}
        <Button variant="secondary" size="sm" onClick={add}>
          <Plus aria-hidden /> Add action item
        </Button>
      </fieldset>
    </FormDialog>
  );
}

/** Hand in a document, or a new version of one that came back for changes. */
export function DocumentDialog({ projectId, row, onClose }: Close & { projectId?: string; row?: DocumentRow }) {
  const { id, field } = useProjectChoice(row?.projectId ?? projectId, "mine");
  const project = useData<ProjectDetail>(row || !id ? null : `/projects/${id}`).data;
  const evidence = useEvidence();
  const [target, setTarget] = useState("weekly_report");
  const monday = weekStart(todayISO());
  const open = project?.deliverableList.filter((d) => d.state !== "approved") ?? [];
  // A deliverable picked for one project must not be sent for another.
  const deliverable = open.find((d) => d.id === target);
  const kind = deliverable ? "deliverable" : ["weekly_report", "report", "other"].includes(target) ? target : "report";

  return (
    <FormDialog
      title={row ? "Submit a new version" : "Submit a document"}
      description={row ? `${row.title}. Earlier versions stay on record.` : "Your team lead checks it first, then your mentor evaluates it."}
      submitLabel="Submit for review"
      done="Submitted for review"
      onClose={onClose}
      onSubmit={async (f) => {
        const common = { note: text(f, "note"), links: evidence.all() };
        if (common.links.length === 0) throw new Error("Attach a file or add a link");
        if (row) return save("POST", `/documents/${row.id}/versions`, common);
        return save("POST", "/documents", { ...common, projectId: id, title: text(f, "title"), kind, deliverableId: deliverable?.id ?? null, periodStart: orNull(f, "periodStart"), periodEnd: orNull(f, "periodEnd") });
      }}
    >
      {!row && (
        <>
          {field}
          <Field id="o-kind" label="What is it?">
            <Select id="o-kind" value={deliverable ? target : kind} onChange={(e) => setTarget(e.target.value)}>
              <option value="weekly_report">Weekly report</option>
              <option value="report">Technical report</option>
              <option value="other">Other document</option>
              {open.length > 0 && (
                <optgroup label="Project deliverables">
                  {open.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.title}
                    </option>
                  ))}
                </optgroup>
              )}
            </Select>
          </Field>
          <Field id="o-title" label="Title">
            <Input id="o-title" name="title" required minLength={3} maxLength={200} key={deliverable?.id ?? "free"} defaultValue={deliverable?.title ?? ""} />
          </Field>
          {kind !== "deliverable" && (
            <div className="grid gap-4 sm:grid-cols-2">
              <Field id="o-from" label="Period from">
                <Input id="o-from" name="periodStart" type="date" defaultValue={monday} />
              </Field>
              <Field id="o-to" label="Period to">
                <Input id="o-to" name="periodEnd" type="date" defaultValue={addDays(monday, 6)} />
              </Field>
            </div>
          )}
        </>
      )}
      <EvidenceInput id="o-links" label="Files and links" hint="Add GitHub or other links, one per line, or attach files." evidence={evidence} />
      <Field id="o-note" label={row ? "What changed?" : "Note for the reviewers"}>
        <Textarea id="o-note" name="note" className="min-h-20" maxLength={4000} required={!!row} />
      </Field>
    </FormDialog>
  );
}
