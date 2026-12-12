import { Link } from "react-router-dom";
import { portal } from "@portal/config";
import { cn } from "@/lib/utils";
import type { PersonRow } from "../types";
import { textLink } from "./format";
import { PersonAvatar } from "./PersonAvatar";
import { WorkloadBadge, type Column } from "./ui";

export const nameColumn: Column<PersonRow>[] = [
  {
    key: "name",
    head: "Name",
    cell: (p) => (
      <div className="flex items-center gap-3">
        <PersonAvatar id={p.id} name={p.name} photoId={p.photoId} />
        <div>
          <Link to={`${portal.base}/people/${p.id}`} className={textLink}>
            {p.name}
          </Link>
          <span className="block text-xs text-muted">{p.email}</span>
        </div>
      </div>
    ),
  },
];
export const studyColumn: Column<PersonRow>[] = [
  {
    key: "dept",
    head: "Department",
    cell: (p) => (
      <>
        {p.department}
        <span className="block text-xs text-muted">{[p.year, p.rollNumber].filter(Boolean).join(" · ")}</span>
      </>
    ),
  },
];
export const workColumns: Column<PersonRow>[] = [
  { key: "done", head: "Tasks approved", num: true, cell: (p) => p.numbers && `${p.numbers.approvedTasks} / ${p.numbers.tasks}` },
  { key: "late", head: "Overdue", num: true, cell: (p) => p.numbers && <span className={cn(p.numbers.overdueTasks > 0 && "font-semibold text-danger")}>{p.numbers.overdueTasks}</span> },
  { key: "load", head: "Workload", cell: (p) => p.numbers && <WorkloadBadge value={p.numbers.workload} /> },
];
