import { CalendarClock, Users } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { portal } from "@portal/config";
import { useMe } from "@/portals/me";
import { PriorityTag, StatusBadge } from "@/modules/student/components/StatusBadge";
import { dueLabel } from "@/modules/student/services/dates";
import { cn, formatDate } from "@/lib/utils";
import { save } from "../api";
import type { TaskRow } from "../types";
import { FormError } from "./FormDialog";
import { useAction } from "./useAction";

type ColumnId = "todo" | "doing" | "review" | "done";
const columns: { id: ColumnId; title: string }[] = [
  { id: "todo", title: "To do" },
  { id: "doing", title: "In progress" },
  { id: "review", title: "Under review" },
  { id: "done", title: "Approved" },
];
/** Overdue tasks stay in the column they had reached. */
const columnOf = (t: TaskRow): ColumnId => (t.status === "approved" ? "done" : t.status === "submitted" ? "review" : t.started ? "doing" : "todo");

/**
 * Kanban board: To do, In progress, Under review, Approved. People move their own cards.
 * Work reaches "Under review" only by handing it in, and "Approved" only through the mentor.
 */
export function Board({ tasks, showProject = true }: { tasks: TaskRow[]; showProject?: boolean }) {
  const me = useMe();
  const own = (t: TaskRow) => t.student.id === me.id;
  const navigate = useNavigate();
  const { error, run } = useAction();
  const [dragged, setDragged] = useState<TaskRow | null>(null);
  const start = (t: TaskRow) => void run(() => save("PATCH", `/student/tasks/${t.id}/status`, { status: "in_progress" }), "Task started");
  const accepts = (c: ColumnId) => dragged !== null && ((c === "doing" && columnOf(dragged) === "todo") || (c === "review" && columnOf(dragged) === "doing"));
  const drop = (c: ColumnId) => {
    if (!dragged || !accepts(c)) return;
    if (c === "doing") start(dragged);
    else navigate(`${portal.base}/tasks/${dragged.id}`); // the task page has the hand-in form
    setDragged(null);
  };

  return (
    <div>
      <FormError error={error} />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {columns.map((c) => {
          const cards = tasks.filter((t) => columnOf(t) === c.id);
          return (
            <section
              key={c.id}
              aria-label={c.title}
              onDragOver={(e) => accepts(c.id) && e.preventDefault()}
              onDrop={() => drop(c.id)}
              className={cn("rounded-card bg-frost/60 p-3", accepts(c.id) && "outline-2 outline-ocean outline-dashed")}
            >
              <h2 className="flex items-center justify-between px-1 pb-3 text-sm font-bold">
                {c.title} <span className="font-sans text-xs font-semibold text-muted tabular-nums">{cards.length}</span>
              </h2>
              <ul className="space-y-2.5">
                {cards.map((t) => (
                  <li
                    key={t.id}
                    draggable={own(t) && (c.id === "todo" || c.id === "doing")}
                    onDragStart={() => setDragged(t)}
                    onDragEnd={() => setDragged(null)}
                    className="rounded-control border border-line bg-white p-3 shadow-soft"
                  >
                    <Link to={`${portal.base}/tasks/${t.id}`} draggable={false} className="block text-sm leading-snug font-semibold hover:text-ocean">
                      {t.title}
                    </Link>
                    <p className="mt-1 text-xs text-muted">{[own(t) ? null : t.student.name, showProject ? t.projectTitle : null].filter(Boolean).join(" · ")}</p>
                    <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-muted">
                      <span className={cn("inline-flex items-center gap-1", t.late && "font-semibold text-danger")} title={formatDate(t.dueDate)}>
                        <CalendarClock className="size-3.5" aria-hidden /> {c.id === "done" || c.id === "review" ? formatDate(t.dueDate) : dueLabel(t.dueDate)}
                      </span>
                      {t.priority === "high" && <PriorityTag priority="high" />}
                      {t.groupId && (
                        <span className="inline-flex items-center gap-1">
                          <Users className="size-3.5" aria-hidden /> Group
                        </span>
                      )}
                    </div>
                    {(t.status === "needs_changes" || t.status === "blocked") && <StatusBadge status={t.status} className="mt-2.5" />}
                    {t.status === "submitted" && <p className="mt-2 text-xs font-semibold text-ocean">With the {t.reviewStage === "leader" ? "team lead" : "mentor"}</p>}
                    {own(t) && c.id === "todo" && (
                      <button type="button" onClick={() => start(t)} className="mt-2.5 text-xs font-semibold text-ocean hover:underline">
                        Start task
                      </button>
                    )}
                  </li>
                ))}
                {cards.length === 0 && <li className="px-1 py-4 text-sm text-muted">No tasks here.</li>}
              </ul>
            </section>
          );
        })}
      </div>
    </div>
  );
}
