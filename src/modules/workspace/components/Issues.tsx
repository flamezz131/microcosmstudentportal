import { useState } from "react";
import { Link } from "react-router-dom";
import { portal } from "@portal/config";
import { Button } from "@/components/ui/button";
import { EmptyBlock } from "@/modules/student/components/States";
import { timeAgo } from "@/modules/student/services/dates";
import { save } from "../api";
import type { IssueRow } from "../types";
import { textLink } from "./format";
import { FormError } from "./FormDialog";
import { ResolveDialog } from "./teamDialogs";
import { IssueBadge, Pill, Prose } from "./ui";
import { useAction } from "./useAction";

const kinds = { blocker: "Technical blocker", dependency: "Waiting on someone", risk: "Technical risk" };
const order = { escalated: 0, open: 1, resolved: 2 };

/** Blockers, dependencies and risks: open ones first, with the actions each role may take. */
export function Issues({ issues, showProject = true, readOnly = false }: { issues: IssueRow[]; showProject?: boolean; readOnly?: boolean }) {
  const { busy, error, run } = useAction();
  const [resolving, setResolving] = useState<IssueRow | null>(null);
  if (issues.length === 0) return <EmptyBlock title="No blockers" text="Anything that slows the work down will be listed here." />;
  const act = (i: IssueRow, action: "escalate" | "reopen", done: string) => void run(() => save("PATCH", `/issues/${i.id}`, { action }), done);

  return (
    <>
      <FormError error={error} />
      <ul className="space-y-3">
        {[...issues]
          .sort((a, b) => order[a.status] - order[b.status])
          .map((i) => (
            <li key={i.id} className="rounded-card border border-line bg-white p-5 shadow-soft">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="font-semibold">{i.title}</h3>
                  <p className="mt-0.5 text-xs text-muted">
                    {kinds[i.kind]} · {i.reporter.name} · {timeAgo(i.createdAt)}
                    {showProject && ` · ${i.projectTitle}`}
                  </p>
                </div>
                <div className="flex gap-2">
                  {i.status !== "resolved" && i.severity === "high" && <Pill tone="bad">High severity</Pill>}
                  <IssueBadge value={i.status} />
                </div>
              </div>
              {i.description && <Prose className="mt-3">{i.description}</Prose>}
              {i.taskId && (
                <p className="mt-2 text-sm">
                  Task:{" "}
                  <Link to={`${portal.base}/tasks/${i.taskId}`} className={textLink}>
                    {i.taskTitle}
                  </Link>
                </p>
              )}
              {i.resolution && (
                <div className="mt-3 rounded-control bg-frost/60 p-3 text-sm">
                  <p className="text-xs font-semibold text-muted">Resolution</p>
                  <Prose>{i.resolution}</Prose>
                </div>
              )}
              {!readOnly && (
                <div className="mt-4 flex flex-wrap gap-2">
                  {i.status !== "resolved" ? (
                    <Button size="sm" variant="secondary" onClick={() => setResolving(i)}>
                      Mark resolved
                    </Button>
                  ) : (
                    <Button size="sm" variant="ghost" disabled={busy} onClick={() => act(i, "reopen", "Reopened")}>
                      Reopen
                    </Button>
                  )}
                  {i.status === "open" && i.canEscalate && (
                    <Button size="sm" variant="secondary" disabled={busy} onClick={() => act(i, "escalate", "Escalated to the admin")}>
                      Escalate to admin
                    </Button>
                  )}
                </div>
              )}
            </li>
          ))}
      </ul>
      {resolving && <ResolveDialog issue={resolving} onClose={() => setResolving(null)} />}
    </>
  );
}
