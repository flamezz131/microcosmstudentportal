import { useState, type FormEvent } from "react";
import { Link, useParams } from "react-router-dom";
import { PortalPage } from "@/components/portal/PortalPage";
import { Button } from "@/components/ui/button";
import { Field, Input, Textarea } from "@/components/ui/input";
import { useToast } from "@/context/ToastContext";
import { formatDate } from "@/lib/utils";
import { BackLink } from "../components/BackLink";
import { errorMessage, parseLinks } from "../components/forms";
import { Panel } from "../components/Panel";
import { ProgressBar } from "../components/ProgressBar";
import { Query } from "../components/States";
import { statusLabel } from "../components/labels";
import { PriorityTag, StatusBadge } from "../components/StatusBadge";
import { useStudentData } from "../hooks/useStudentData";
import { dueLabel, timeAgo } from "../services/dates";
import { studentApi } from "../services";
import { canSubmit } from "../services/rules";
import type { TaskDetail, TaskStatus } from "../types";

const moveLabel: Partial<Record<TaskStatus, string>> = {
  in_progress: "Start or resume work",
  blocked: "I am blocked",
};

function Controls({ task }: { task: TaskDetail }) {
  const { toast } = useToast();
  const [progress, setProgress] = useState(task.progress);
  const [error, setError] = useState<string | null>(null);
  const locked = task.status === "submitted" || task.status === "approved";

  const run = async (fn: () => Promise<unknown>, ok: string) => {
    setError(null);
    try {
      await fn();
      toast({ title: ok });
    } catch (e) {
      setError(errorMessage(e));
    }
  };

  return (
    <Panel title="Update this task">
      {locked ? (
        <p className="text-sm text-muted">
          {task.status === "approved"
            ? "Your mentor approved this task. It cannot be changed."
            : "You submitted this task. Your mentor will review it."}
        </p>
      ) : (
        <div className="space-y-5">
          <div>
            <label htmlFor="progress" className="text-sm font-medium">
              How much is done? <span className="font-bold">{progress}%</span>
            </label>
            <input
              id="progress"
              type="range"
              min={0}
              max={100}
              step={5}
              value={progress}
              onChange={(e) => setProgress(Number(e.target.value))}
              className="mt-2 w-full accent-[var(--color-gold)]"
            />
            <Button
              type="button"
              size="sm"
              variant="secondary"
              className="mt-2"
              onClick={() =>
                run(
                  () => studentApi.updateTask(task.id, { progress }),
                  "Progress saved",
                )
              }
            >
              Save progress
            </Button>
          </div>
          {task.allowedStatuses.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {task.allowedStatuses.map((s) => (
                <Button
                  key={s}
                  type="button"
                  size="sm"
                  variant="secondary"
                  onClick={() =>
                    run(
                      () => studentApi.updateTask(task.id, { status: s }),
                      `Marked as ${statusLabel(s).toLowerCase()}`,
                    )
                  }
                >
                  {moveLabel[s] ?? statusLabel(s)}
                </Button>
              ))}
            </div>
          )}
        </div>
      )}
      {error && (
        <p role="alert" className="mt-3 text-sm font-medium text-amber">
          {error}
        </p>
      )}
      <p className="mt-4 text-xs text-muted">
        Only your mentor can approve a task.
      </p>
    </Panel>
  );
}

function SubmitForm({ task }: { task: TaskDetail }) {
  const { toast } = useToast();
  const [note, setNote] = useState("");
  const [links, setLinks] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const resubmit = task.status === "needs_changes";

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await studentApi.submitTask(task.id, {
        note,
        evidenceLinks: parseLinks(links),
      });
      toast({
        title: resubmit ? "Task sent again" : "Task submitted",
        description: "Your mentor will review it.",
      });
      setNote("");
      setLinks("");
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  if (!canSubmit(task.status)) {
    return (
      <Panel title="Submit your work">
        <p className="text-sm text-muted">
          {task.status === "assigned"
            ? "Start the task first. Then you can submit your work here."
            : task.status === "blocked"
              ? "Move the task out of Blocked to submit."
              : task.status === "approved"
                ? "Approved. Nothing more to submit."
                : "Waiting for your mentor's review."}
        </p>
      </Panel>
    );
  }
  return (
    <Panel title={resubmit ? "Send your work again" : "Submit your work"}>
      <form onSubmit={submit} aria-label="Submit task" className="space-y-4">
        <Field id="note" label="What did you do?">
          <Textarea
            id="note"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Short note for your mentor"
          />
        </Field>
        <Field
          id="links"
          label="Proof links"
          hint="Links to files, folders or screenshots. One per line."
        >
          <Textarea
            id="links"
            className="min-h-20"
            value={links}
            onChange={(e) => setLinks(e.target.value)}
            placeholder="https://…"
          />
        </Field>
        {error && (
          <p role="alert" className="text-sm font-medium text-amber">
            {error}
          </p>
        )}
        <Button type="submit" disabled={busy}>
          {busy ? "Sending…" : resubmit ? "Send again" : "Submit for review"}
        </Button>
      </form>
    </Panel>
  );
}

function Comments({ task }: { task: TaskDetail }) {
  const [text, setText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const add = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      await studentApi.addTaskComment(task.id, text);
      setText("");
    } catch (err) {
      setError(errorMessage(err));
    }
  };
  return (
    <Panel title="Comments">
      {task.comments.length === 0 && (
        <p className="mb-3 text-sm text-muted">No comments yet.</p>
      )}
      <ul className="space-y-3">
        {task.comments.map((c) => (
          <li
            key={c.id}
            className={
              c.authorRole === "mentor"
                ? "rounded-control bg-frost/70 p-3"
                : "rounded-control border border-line p-3"
            }
          >
            <p className="text-xs font-semibold text-muted">
              {c.author}
              {c.authorRole === "mentor" ? " (mentor)" : ""} ·{" "}
              {timeAgo(c.createdAt)}
            </p>
            <p className="mt-1 text-sm">{c.text}</p>
          </li>
        ))}
      </ul>
      <form
        onSubmit={add}
        aria-label="Add comment"
        className="mt-4 flex flex-col gap-2 sm:flex-row"
      >
        <Input
          aria-label="Comment"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Write a comment"
        />
        <Button type="submit" variant="secondary">
          Add
        </Button>
      </form>
      {error && (
        <p role="alert" className="mt-2 text-sm font-medium text-amber">
          {error}
        </p>
      )}
    </Panel>
  );
}

/** /student/tasks/:taskId */
export default function TaskDetailsPage() {
  const { taskId = "" } = useParams();
  const state = useStudentData((api) => api.getTask(taskId), [taskId]);
  return (
    <>
      <BackLink to="/student/tasks">All tasks</BackLink>
      <Query state={state} label="Loading task">
        {(t) => (
          <PortalPage
            title={t.title}
            subtitle={`${t.projectTitle} · given by ${t.assignedBy}`}
            actions={<StatusBadge status={t.status} className="text-sm" />}
          >
            <div className="grid gap-6 lg:grid-cols-3">
              <div className="space-y-6 lg:col-span-2">
                <Panel title="What to do">
                  <p className="text-sm leading-relaxed">
                    {t.description || "No description."}
                  </p>
                  <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-1 text-sm text-muted">
                    <span>
                      Due {formatDate(t.dueDate)} ({dueLabel(t.dueDate)})
                    </span>
                    <PriorityTag priority={t.priority} />
                    <Link
                      to={`/student/projects/${t.projectId}`}
                      className="font-medium text-ocean hover:underline"
                    >
                      Open project
                    </Link>
                  </div>
                  <ProgressBar
                    value={t.progress}
                    label="Task progress"
                    className="mt-4"
                    tone="gold"
                  />
                </Panel>
                {t.reviews.length > 0 && (
                  <Panel title="Mentor feedback">
                    <ul className="space-y-3">
                      {[...t.reviews].reverse().map((r) => (
                        <li
                          key={r.id}
                          className="rounded-control bg-frost/70 p-3"
                        >
                          <p className="text-xs font-semibold text-muted">
                            {r.mentor} · {timeAgo(r.createdAt)} ·{" "}
                            {r.decision === "approved"
                              ? "Approved"
                              : r.decision === "needs_changes"
                                ? "Changes requested"
                                : "Comment"}
                          </p>
                          <p className="mt-1 text-sm">{r.text}</p>
                        </li>
                      ))}
                    </ul>
                  </Panel>
                )}
                <SubmitForm task={t} />
                {t.submissions.length > 0 && (
                  <Panel title="Your submissions">
                    <ul className="space-y-3">
                      {[...t.submissions].reverse().map((s) => (
                        <li
                          key={s.id}
                          className="rounded-control border border-line p-3 text-sm"
                        >
                          <p className="text-xs font-semibold text-muted">
                            Version {s.version} · {timeAgo(s.submittedAt)}
                          </p>
                          <p className="mt-1">{s.note}</p>
                          {s.evidenceLinks.length > 0 && (
                            <ul className="mt-2 space-y-0.5">
                              {s.evidenceLinks.map((l) => (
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
                        </li>
                      ))}
                    </ul>
                  </Panel>
                )}
              </div>
              <div className="space-y-6">
                <Controls key={`${t.id}-${t.status}`} task={t} />
                <Comments task={t} />
              </div>
            </div>
          </PortalPage>
        )}
      </Query>
    </>
  );
}
