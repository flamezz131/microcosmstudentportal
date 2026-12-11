import { useMemo, useState } from "react";
import { PortalPage } from "@/components/portal/PortalPage";
import { Input, Select } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { EmptyBlock, Query } from "../components/States";
import { statusLabel } from "../components/labels";
import { TaskCard } from "../components/TaskCard";
import { useStudentData } from "../hooks/useStudentData";
import { taskStatuses, type TaskStatus } from "../types";

/** /student/tasks */
export default function TasksPage() {
  const state = useStudentData((api) => api.listTasks());
  const [status, setStatus] = useState<TaskStatus | "all">("all");
  const [project, setProject] = useState("all");
  const [search, setSearch] = useState("");

  const tasks = useMemo(() => state.data ?? [], [state.data]);
  const projects = useMemo(
    () => [
      ...new Map(tasks.map((t) => [t.projectId, t.projectTitle])).entries(),
    ],
    [tasks],
  );
  const shown = tasks
    .filter((t) => (status === "all" ? true : t.status === status))
    .filter((t) => (project === "all" ? true : t.projectId === project))
    .filter((t) => t.title.toLowerCase().includes(search.trim().toLowerCase()))
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  const count = (s: TaskStatus) => tasks.filter((t) => t.status === s).length;

  return (
    <PortalPage
      title="Tasks"
      subtitle="Everything your mentors have given you. Open a task to update it, add proof and submit."
    >
      <Query state={state} label="Loading tasks">
        {() => (
          <>
            <div
              role="group"
              aria-label="Filter by status"
              className="flex flex-wrap gap-2"
            >
              {(["all", ...taskStatuses] as const).map((s) => {
                const active = status === s;
                const n = s === "all" ? tasks.length : count(s);
                return (
                  <button
                    key={s}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setStatus(s)}
                    className={cn(
                      "rounded-full border px-3.5 py-1.5 text-sm font-medium transition",
                      active
                        ? "border-gold bg-gold text-abyss"
                        : "border-line bg-white hover:border-gold/60",
                    )}
                  >
                    {s === "all" ? "All" : statusLabel(s)}{" "}
                    <span className="ml-1 text-xs opacity-70">{n}</span>
                  </button>
                );
              })}
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <Input
                aria-label="Search tasks"
                placeholder="Search tasks"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <Select
                aria-label="Filter by project"
                value={project}
                onChange={(e) => setProject(e.target.value)}
              >
                <option value="all">All projects</option>
                {projects.map(([id, title]) => (
                  <option key={id} value={id}>
                    {title}
                  </option>
                ))}
              </Select>
            </div>
            <div className="mt-6">
              {shown.length === 0 ? (
                <EmptyBlock
                  title="No tasks match"
                  text="Try another status or clear the search."
                />
              ) : (
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {shown.map((t) => (
                    <TaskCard key={t.id} task={t} />
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </Query>
    </PortalPage>
  );
}
