import { FileText, ListChecks } from "lucide-react";
import { Link } from "react-router-dom";
import { portal } from "@portal/config";
import { timeAgo } from "@/modules/student/services/dates";
import type { QueueItem } from "../types";
import { Pill } from "./ui";

/** Submissions waiting for review, oldest first. */
export function QueueList({ items, showStage }: { items: QueueItem[]; showStage: boolean }) {
  if (items.length === 0) return <p className="text-sm text-muted">Nothing is waiting for review.</p>;
  return (
    <ul className="divide-y divide-line">
      {items.map((q) => {
        const Icon = q.type === "task" ? ListChecks : FileText;
        return (
          <li key={q.id}>
            <Link to={`${portal.base}/${q.type === "task" ? "tasks" : "documents"}/${q.id}`} className="group flex items-center gap-3.5 py-3">
              <span className="grid size-9 shrink-0 place-items-center rounded-full bg-frost text-ocean">
                <Icon className="size-4" aria-hidden />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-semibold group-hover:text-ocean">{q.title}</span>
                <span className="block text-xs text-muted">
                  {q.student.name} · {q.projectTitle}
                </span>
                <span className="block text-xs text-muted">
                  {q.type === "task" ? "Task" : "Document"}, version {q.version} · {timeAgo(q.submittedAt)}
                </span>
              </span>
              {showStage && <Pill tone="info">With the {q.stage === "leader" ? "team lead" : "mentor"}</Pill>}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
