import { CalendarClock } from "lucide-react";
import { Link } from "react-router-dom";
import { formatDate } from "@/lib/utils";
import { dueLabel } from "../services/dates";
import type { TaskSummary } from "../types";
import { ProgressBar } from "./ProgressBar";
import { StatusBadge } from "./StatusBadge";

/** One task as a link card. Used on the task list, project pages and the dashboard. */
export function TaskCard({
  task,
  showProject = true,
}: {
  task: TaskSummary;
  showProject?: boolean;
}) {
  const open = task.status !== "approved" && task.status !== "submitted";
  return (
    <Link
      to={`/student/tasks/${task.id}`}
      className="block rounded-card border border-line bg-white p-4 shadow-soft transition hover:-translate-y-0.5 hover:border-gold/60"
    >
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-sm leading-snug font-semibold">{task.title}</h3>
        <StatusBadge status={task.status} />
      </div>
      {showProject && (
        <p className="mt-1 text-xs text-muted">{task.projectTitle}</p>
      )}
      <div className="mt-3 flex items-center gap-2 text-xs text-muted">
        <CalendarClock className="size-3.5" aria-hidden />
        <span>{formatDate(task.dueDate)}</span>
        {open && (
          <span
            className={
              task.status === "overdue" ? "font-semibold text-red-600" : ""
            }
          >
            · {dueLabel(task.dueDate)}
          </span>
        )}
      </div>
      <ProgressBar
        value={task.progress}
        label={`${task.title} progress`}
        className="mt-3"
        tone="gold"
      />
    </Link>
  );
}
