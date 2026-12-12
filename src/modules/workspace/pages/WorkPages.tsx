import { useState, type FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { portal } from "@portal/config";
import { useMe } from "@/portals/me";
import { PortalPage } from "@/components/portal/PortalPage";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { BackLink } from "@/modules/student/components/BackLink";
import { Panel } from "@/modules/student/components/Panel";
import { ProgressBar } from "@/modules/student/components/ProgressBar";
import { Query } from "@/modules/student/components/States";
import OwnTaskPage from "@/modules/student/pages/TaskDetailsPage";
import { PriorityTag, StatusBadge } from "@/modules/student/components/StatusBadge";
import { dueLabel, timeAgo } from "@/modules/student/services/dates";
import { cn, formatDate } from "@/lib/utils";
import { save, useData } from "../api";
import { textLink } from "../components/format";
import { FormDialog, FormError } from "../components/FormDialog";
import { History } from "../components/History";
import { documentKinds } from "../components/labels";
import { TaskEditDialog } from "../components/planDialogs";
import { QueueList } from "../components/QueueList";
import { ReviewPanel } from "../components/ReviewPanel";
import { DocumentDialog } from "../components/teamDialogs";
import { DocumentBadge, Prose } from "../components/ui";
import { useAction } from "../components/useAction";
import { withScope } from "../scope";
import type { DocumentFull, QueueItem, Scope, TaskFull } from "../types";

export function ReviewsPage({ scope = "" }: { scope?: Scope }) {
  const admin = useMe().role === "admin";
  const state = useData<QueueItem[]>(withScope("/reviews/queue", scope), { pollMs: 60_000 });
  return (
    <PortalPage
      title="Reviews"
      subtitle={admin ? "Everything waiting for a team lead or a mentor." : scope === "lead" ? "Check each submission, then send it to the mentor or ask for changes." : "Work ready for your technical evaluation and final approval."}
    >
      <Query state={state} label="Loading reviews">
        {(items) => (
          <Panel>
            <QueueList items={items} showStage={admin} />
          </Panel>
        )}
      </Query>
    </PortalPage>
  );
}

function Comments({ task }: { task: TaskFull }) {
  const { busy, error, run } = useAction();
  const [value, setValue] = useState("");
  const send = async (e: FormEvent) => {
    e.preventDefault();
    if (await run(() => save("POST", `/tasks/${task.id}/comments`, { text: value }))) setValue("");
  };
  return (
    <Panel title="Comments">
      {task.comments.length === 0 && <p className="text-sm text-muted">No comments yet.</p>}
      <ul className="space-y-3">
        {task.comments.map((c) => (
          <li key={c.id} className="rounded-control border border-line p-3">
            <p className="text-xs font-semibold text-muted">
              {c.author} ({c.authorRole}) · {timeAgo(c.createdAt)}
            </p>
            <Prose className="mt-1">{c.text}</Prose>
          </li>
        ))}
      </ul>
      <form onSubmit={send} className="mt-4 flex gap-2">
        <Input aria-label="Comment" placeholder="Write a comment" value={value} maxLength={1000} onChange={(e) => setValue(e.target.value)} />
        <Button type="submit" variant="secondary" disabled={busy || !value.trim()}>
          Send
        </Button>
      </form>
      <FormError error={error} />
    </Panel>
  );
}

function Task({ t }: { t: TaskFull }) {
  const admin = t.myRole === "admin";
  const planner = t.myRole !== null && t.myRole !== "member";
  const navigate = useNavigate();
  const [dialog, setDialog] = useState<"edit" | "delete" | null>(null);
  return (
    <PortalPage
      title={t.title}
      subtitle={
        <>
          <Link to={`${portal.base}/people/${t.student.id}`} className={textLink}>
            {t.student.name}
          </Link>{" "}
          ·{" "}
          <Link to={`${portal.base}/projects/${t.projectId}?tab=tasks`} className={textLink}>
            {t.projectTitle}
          </Link>
        </>
      }
      actions={
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge status={t.status} className="text-sm" />
          {planner && (admin || t.status !== "approved") && (
            <>
              <Button size="sm" variant="secondary" onClick={() => setDialog("edit")}>
                Edit
              </Button>
              {(admin || t.submissions.length === 0) && (
                <Button size="sm" variant="ghost" onClick={() => setDialog("delete")}>
                  Delete
                </Button>
              )}
            </>
          )}
        </div>
      }
    >
      <div className="grid items-start gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Panel title="What to do">
            {t.description ? <Prose>{t.description}</Prose> : <p className="text-sm text-muted">No description.</p>}
            <div className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted">
              <span className={cn(t.late && "font-semibold text-danger")}>
                Due {formatDate(t.dueDate)}
                {t.status !== "approved" && t.status !== "submitted" && ` (${dueLabel(t.dueDate)})`}
              </span>
              <PriorityTag priority={t.priority} />
              <span>Assigned by {t.assignedBy}</span>
            </div>
            <p className="mt-4 mb-1 text-xs text-muted">Reported by the student: {t.progress}%</p>
            <ProgressBar value={t.progress} label="Progress reported by the student" />
          </Panel>
          <Panel title="Submissions and reviews">
            <History versions={t.submissions} reviews={t.reviews} />
          </Panel>
        </div>
        <div className="space-y-6">
          <ReviewPanel key={`${t.id}-${t.reviewStage}`} path={`/tasks/${t.id}/review`} stage={t.reviewStage} reviewAs={t.reviewAs} />
          {t.group.length > 1 && (
            <Panel title="Group">
              <ul className="space-y-2.5 text-sm">
                {t.group.map((g) => (
                  <li key={g.taskId} className="flex items-center justify-between gap-3">
                    {g.taskId === t.id ? (
                      <span className="font-semibold">{g.student.name}</span>
                    ) : (
                      <Link to={`${portal.base}/tasks/${g.taskId}`} className={textLink}>
                        {g.student.name}
                      </Link>
                    )}
                    <StatusBadge status={g.status} />
                  </li>
                ))}
              </ul>
            </Panel>
          )}
          <Comments task={t} />
        </div>
      </div>
      {dialog === "edit" && <TaskEditDialog task={t} admin={admin} onClose={() => setDialog(null)} />}
      {dialog === "delete" && (
        <FormDialog
          title="Delete this task?"
          description={`“${t.title}” will be removed for ${t.student.name}${t.submissions.length ? ", with everything they submitted for it" : ""}.`}
          submitLabel="Delete"
          danger
          done="Task deleted"
          onClose={() => setDialog(null)}
          onSubmit={async () => {
            await save("DELETE", `/tasks/${t.id}`);
            navigate(`${portal.base}/projects/${t.projectId}?tab=tasks`, { replace: true });
          }}
        />
      )}
    </PortalPage>
  );
}

/**
 * One task. Its own student gets the page for doing and handing in the work; a lead, mentor or admin
 * gets the page for editing and reviewing it.
 */
export function TaskRoute() {
  const { taskId = "" } = useParams();
  const me = useMe();
  const state = useData<TaskFull>(`/tasks/${encodeURIComponent(taskId)}`);
  return (
    <Query state={state} label="Loading task">
      {(t) =>
        t.student.id === me.id ? (
          <OwnTaskPage />
        ) : (
          <div className="mx-auto max-w-7xl">
            <BackLink to={`${portal.base}/projects/${t.projectId}?tab=tasks`}>Project tasks</BackLink>
            <Task t={t} />
          </div>
        )
      }
    </Query>
  );
}

function DocumentView({ d }: { d: DocumentFull }) {
  const own = d.student.id === useMe().id;
  const [revising, setRevising] = useState(false);
  const stage = d.status === "leader_review" ? "leader" : d.status === "mentor_review" ? "mentor" : null;
  return (
    <PortalPage
      title={d.title}
      subtitle={
        <>
          {!own && `${d.student.name} · `}
          <Link to={`${portal.base}/projects/${d.projectId}?tab=records`} className={textLink}>
            {d.projectTitle}
          </Link>
        </>
      }
      actions={
        <div className="flex items-center gap-3">
          <DocumentBadge value={d.status} />
          {own && d.status === "needs_changes" && <Button onClick={() => setRevising(true)}>Submit a new version</Button>}
        </div>
      }
    >
      <div className="grid items-start gap-6 lg:grid-cols-3">
        <Panel title="Versions and reviews" className="lg:col-span-2">
          <History versions={d.versions} reviews={d.reviews} />
        </Panel>
        <div className="space-y-6">
          {!own && <ReviewPanel key={`${d.id}-${d.status}-${d.version}`} path={`/documents/${d.id}/review`} stage={stage} reviewAs={d.reviewAs} />}
          <Panel title="Details">
            <dl className="space-y-3 text-sm">
              {[
                ["Type", documentKinds[d.kind]],
                ["Deliverable", d.deliverableTitle],
                ["Reporting period", d.periodStart && `${formatDate(d.periodStart)} to ${formatDate(d.periodEnd)}`],
                ["Current version", String(d.version)],
                ["First submitted", timeAgo(d.createdAt)],
              ]
                .filter(([, v]) => v)
                .map(([k, v]) => (
                  <div key={k}>
                    <dt className="text-xs text-muted">{k}</dt>
                    <dd className="font-semibold">{v}</dd>
                  </div>
                ))}
            </dl>
          </Panel>
        </div>
      </div>
      {revising && <DocumentDialog row={d} onClose={() => setRevising(false)} />}
    </PortalPage>
  );
}

/** /<role>/documents/:documentId */
export function DocumentPage() {
  const { documentId = "" } = useParams();
  const state = useData<DocumentFull>(`/documents/${encodeURIComponent(documentId)}`);
  return (
    <div className="mx-auto max-w-7xl">
      <BackLink to={`${portal.base}/documents`}>All documents</BackLink>
      <Query state={state} label="Loading document">
        {(d) => <DocumentView d={d} />}
      </Query>
    </div>
  );
}
