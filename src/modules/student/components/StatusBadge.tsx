import { cn } from "@/lib/utils";
import type { Priority, TaskStatus } from "../types";
import { taskStatusLabels } from "./labels";

const tones: Record<TaskStatus, string> = {
  assigned: "bg-frost text-ink",
  in_progress: "bg-gold/25 text-amber",
  submitted: "bg-ocean/15 text-ocean",
  needs_changes: "bg-amber/15 text-amber ring-1 ring-amber/30",
  approved: "bg-ocean-dark text-white",
  blocked: "bg-danger/12 text-danger",
  overdue: "bg-red-600 text-white",
};

export function StatusBadge({
  status,
  className,
}: {
  status: TaskStatus;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap",
        tones[status],
        className,
      )}
    >
      {taskStatusLabels[status]}
    </span>
  );
}

const priorityTone: Record<Priority, string> = {
  low: "text-muted",
  medium: "text-ink",
  high: "text-amber",
};

export function PriorityTag({ priority }: { priority: Priority }) {
  return (
    <span
      className={cn("text-xs font-semibold capitalize", priorityTone[priority])}
    >
      {priority} priority
    </span>
  );
}
