import { Panel } from "@/modules/student/components/Panel";
import type { StudentFull } from "../types";
import { pct, score } from "./format";
import { TrendChart } from "./TrendChart";
import { Stat, Table, WorkloadBadge } from "./ui";

/** One student's results: overall, per project and over time. */
export function StudentNumbersView({ s }: { s: StudentFull }) {
  const n = s.numbers;
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <Stat label="Tasks approved" value={pct(n.completion)} note={`${n.approvedTasks} of ${n.tasks}`} />
        <Stat label="Handed in on time" value={pct(n.onTime)} note="First submission by the due date" />
        <Stat label="Weekly updates sent" value={pct(n.reporting)} note="Of the finished weeks" />
        <Stat label="Mentor score" value={score(n.technical)} note="Average of all evaluations" />
        <Stat label="Overdue now" value={n.overdueTasks} alert={n.overdueTasks > 0} />
        <Stat label="Open tasks" value={n.openTasks} note={`${n.workload[0]!.toUpperCase()}${n.workload.slice(1)} workload`} />
        <Stat label="Sent back for changes" value={pct(n.revisions)} note="Of everything handed in" />
        <Stat label="Hours reported" value={n.hours} />
      </div>
      <Panel title="Tasks due and approved each week">
        <TrendChart points={s.trend} />
      </Panel>
      {s.byProject.length > 0 && (
        <Table
          caption="Results by project"
          rows={s.byProject}
          columns={[
            {
              key: "p",
              head: "Project",
              cell: (p) => (
                <>
                  <span className="font-semibold">{p.title}</span>
                  <span className="block text-xs text-muted">{p.memberRole}</span>
                </>
              ),
            },
            { key: "a", head: "Approved", num: true, cell: (p) => `${p.approvedTasks} / ${p.tasks}` },
            { key: "t", head: "On time", num: true, cell: (p) => pct(p.onTime) },
            { key: "m", head: "Mentor score", num: true, cell: (p) => score(p.technical) },
            { key: "r", head: "Sent back", num: true, cell: (p) => pct(p.revisions) },
            { key: "w", head: "Workload", cell: (p) => <WorkloadBadge value={p.workload} /> },
          ]}
        />
      )}
    </div>
  );
}
