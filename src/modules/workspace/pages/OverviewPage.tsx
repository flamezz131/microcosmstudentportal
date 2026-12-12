import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { portal } from "@portal/config";
import { useMe } from "@/portals/me";
import { PortalPage } from "@/components/portal/PortalPage";
import { useAuth } from "@/context/AuthContext";
import { Panel } from "@/modules/student/components/Panel";
import { ProgressBar } from "@/modules/student/components/ProgressBar";
import { Query } from "@/modules/student/components/States";
import { dueLabel } from "@/modules/student/services/dates";
import { cn, formatDate } from "@/lib/utils";
import { useData } from "../api";
import { textLink } from "../components/format";
import { QueueList } from "../components/QueueList";
import { TrendChart } from "../components/TrendChart";
import { HealthBadge, Stat, Table, type Column } from "../components/ui";
import { withScope } from "../scope";
import type { Overview, ProjectRow, Scope } from "../types";

function Content({ o }: { o: Overview }) {
  const admin = useMe().role === "admin";
  const c = o.counts;
  const columns: Column<ProjectRow>[] = [
    {
      key: "title",
      head: "Project",
      cell: (p) => (
        <Link to={`${portal.base}/projects/${p.id}`} className={textLink}>
          {p.title}
        </Link>
      ),
    },
    { key: "health", head: "Health", cell: (p) => <HealthBadge value={p.health} /> },
    {
      key: "progress",
      head: "Verified progress",
      cell: (p) => (
        <div className="flex w-44 items-center gap-3">
          <ProgressBar value={p.progress} label={`${p.title} verified progress`} />
          <span className="w-9 text-right text-xs tabular-nums">{p.progress}%</span>
        </div>
      ),
    },
    { key: "stage", head: "Stage", cell: (p) => p.stageName },
    { key: "overdue", head: "Overdue", num: true, cell: (p) => <span className={cn(p.overdueTasks > 0 && "font-semibold text-danger")}>{p.overdueTasks}</span> },
    { key: "review", head: "In review", num: true, cell: (p) => p.pendingReviews },
    { key: "next", head: "Next milestone", cell: (p) => (p.nextMilestone ? `${p.nextMilestone.title}, ${formatDate(p.nextMilestone.dueDate)}` : "") },
  ];
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat label="Students" value={c.students} note={admin ? `${c.teamLeads} lead a team` : undefined} to={`${portal.base}/people`} />
        {admin && <Stat label="Mentors" value={c.staffMentors + c.studentMentors} note={`${c.staffMentors} staff, ${c.studentMentors} student`} to={`${portal.base}/people?kind=mentors`} />}
        <Stat label="Active projects" value={c.activeProjects} note={`of ${c.projects} in total`} to={`${portal.base}/projects`} />
        <Stat label="Tasks approved" value={`${c.completedTasks} / ${c.tasks}`} to={`${portal.base}/tasks`} />
        <Stat label="Overdue tasks" value={c.overdueTasks} alert={c.overdueTasks > 0} to={`${portal.base}/tasks`} />
        <Stat label={admin ? "Reviews open" : "Waiting for you"} value={c.pendingReviews} to={`${portal.base}/reviews`} />
        <Stat label="Deliverables pending" value={c.pendingDeliverables} to={`${portal.base}/projects`} />
        <Stat label="Open blockers" value={c.openIssues} to={`${portal.base}/issues`} />
        {!admin && <Stat label="Projects delayed" value={o.projects.filter((p) => p.health === "delayed").length} alert={o.projects.some((p) => p.health === "delayed")} to={`${portal.base}/projects`} />}
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[1.4fr_1fr]">
        <Panel title="Needs your attention">
          {o.attention.length === 0 && <p className="text-sm text-muted">Nothing urgent right now.</p>}
          <ul className="divide-y divide-line">
            {o.attention.map((a) => (
              <li key={a.path + a.title}>
                <Link to={portal.base + a.path} className="group flex items-center gap-4 py-3">
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-semibold group-hover:text-ocean">{a.title}</span>
                    <span className="block text-xs text-muted">{a.meta}</span>
                  </span>
                  <ArrowRight className="size-4 shrink-0 text-muted group-hover:text-ocean" aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
        </Panel>
        <Panel title="Next deadlines" action={<Link to={`${portal.base}/calendar`} className={cn(textLink, "text-sm")}>Calendar</Link>}>
          {o.deadlines.length === 0 && <p className="text-sm text-muted">Nothing due in the next three weeks.</p>}
          <ul className="divide-y divide-line">
            {o.deadlines.map((d) => (
              <li key={d.path + d.title} className="py-2.5 text-sm">
                <Link to={portal.base + d.path} className="font-semibold hover:text-ocean hover:underline">
                  {d.title}
                </Link>
                <p className="text-xs text-muted">
                  <span className="capitalize">{d.type}</span> · <span className={cn(d.late && "font-semibold text-danger")}>{dueLabel(d.dueDate)}</span> · {d.projectTitle}
                </p>
              </li>
            ))}
          </ul>
        </Panel>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-2">
        <Panel title="Tasks due and approved each week">
          <TrendChart points={o.trend} />
        </Panel>
        <Panel title={admin ? "Open reviews" : "Waiting for your review"} action={<Link to={`${portal.base}/reviews`} className={cn(textLink, "text-sm")}>All reviews</Link>}>
          <QueueList items={o.queue} showStage={admin} />
        </Panel>
      </div>

      <section>
        <h2 className="mb-3 text-lg font-bold">Projects</h2>
        <Table caption="Projects" columns={columns} rows={o.projects} />
      </section>
    </div>
  );
}

/** Home of the mentor and admin portals. */
export default function OverviewPage({ scope = "" }: { scope?: Scope }) {
  const admin = useMe().role === "admin";
  const { session } = useAuth();
  const state = useData<Overview>(withScope("/overview", scope), { pollMs: 60_000 });
  return (
    <PortalPage title={`Welcome, ${session?.name ?? ""}`} subtitle={admin ? "Every student, mentor and project in one view." : "Work to evaluate, and how the projects you mentor are moving."}>
      <Query state={state} label="Loading your dashboard">
        {(o) => <Content o={o} />}
      </Query>
    </PortalPage>
  );
}
