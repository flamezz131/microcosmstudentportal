import { MessageSquareText } from "lucide-react";
import { Link } from "react-router-dom";
import { Reveal } from "@/components/animations/Reveal";
import { timeAgo } from "../services/dates";
import type { DashboardData } from "../types";
import { EmptyBlock } from "./States";
import { EventCard } from "./EventCard";
import { Panel } from "./Panel";
import { ProgressBar } from "./ProgressBar";
import { TaskCard } from "./TaskCard";
import { WeeklyChart } from "./WeeklyChart";

const dot: Record<string, string> = {
  task: "bg-gold",
  progress: "bg-ocean",
  event: "bg-amber",
  feedback: "bg-glow",
  achievement: "bg-tide",
};

/** The parts of the dashboard that sit under "What should I do next?". */
export function DashboardSections({ data }: { data: DashboardData }) {
  return (
    <div className="mt-14 space-y-6">
      <Reveal className="grid gap-6 lg:grid-cols-3">
        <Panel
          title="Tasks due this week"
          className="lg:col-span-2"
          action={
            <Link
              to="/student/tasks"
              className="text-sm font-medium text-ocean hover:underline"
            >
              All tasks
            </Link>
          }
        >
          {data.tasksDueThisWeek.length === 0 ? (
            <EmptyBlock
              title="Nothing due this week"
              text="Enjoy the quiet. Check your milestones to plan ahead."
            />
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {data.tasksDueThisWeek.slice(0, 4).map((t) => (
                <TaskCard key={t.id} task={t} />
              ))}
            </div>
          )}
        </Panel>
        <Panel title="Hours per week">
          <WeeklyChart points={data.weeklyChart} />
          <p className="mt-2 text-xs text-muted">
            From your weekly progress updates.
          </p>
        </Panel>
      </Reveal>

      <Reveal className="grid gap-6 lg:grid-cols-3">
        <Panel
          title="Active projects"
          action={
            <Link
              to="/student/projects"
              className="text-sm font-medium text-ocean hover:underline"
            >
              All projects
            </Link>
          }
        >
          <ul className="space-y-4">
            {data.activeProjects.map((p) => (
              <li key={p.id}>
                <Link
                  to={`/student/projects/${p.id}`}
                  className="block hover:opacity-80"
                >
                  <p className="text-sm font-semibold">{p.title}</p>
                  <p className="text-xs text-muted">{p.myRole}</p>
                  <ProgressBar
                    value={p.progress}
                    label={`${p.title} progress`}
                    className="mt-2"
                  />
                </Link>
              </li>
            ))}
          </ul>
        </Panel>
        <Panel
          title="Upcoming events"
          action={
            <Link
              to="/student/events"
              className="text-sm font-medium text-ocean hover:underline"
            >
              All events
            </Link>
          }
        >
          {data.upcomingEvents.length === 0 ? (
            <EmptyBlock title="No upcoming events" />
          ) : (
            <div className="space-y-3">
              {data.upcomingEvents.map((e) => (
                <EventCard key={e.id} event={e} />
              ))}
            </div>
          )}
        </Panel>
        <Panel
          title="Recent mentor feedback"
          action={
            <Link
              to="/student/notifications"
              className="text-sm font-medium text-ocean hover:underline"
            >
              Notifications
            </Link>
          }
        >
          {data.recentFeedback.length === 0 ? (
            <EmptyBlock
              title="No feedback yet"
              text="Feedback from your mentor will show here."
            />
          ) : (
            <ul className="space-y-3">
              {data.recentFeedback.map((f) => (
                <li key={f.id} className="rounded-control bg-frost/60 p-3">
                  <p className="flex items-center gap-2 text-xs font-semibold text-muted">
                    <MessageSquareText className="size-3.5" aria-hidden />{" "}
                    {f.mentor} · {timeAgo(f.createdAt)}
                  </p>
                  <p className="mt-1 text-sm">{f.text}</p>
                  <Link
                    to={`/student/tasks/${f.taskId}`}
                    className="mt-1 inline-block text-xs font-medium text-ocean hover:underline"
                  >
                    View task
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </Reveal>

      <Reveal>
        <Panel title="Activity timeline">
          <ol className="relative space-y-4 border-l border-line pl-5">
            {data.timeline.map((a) => (
              <li key={a.id} className="relative">
                <span
                  className={`absolute -left-[1.55rem] top-1.5 size-2.5 rounded-full ${dot[a.kind]}`}
                  aria-hidden
                />
                <p className="text-sm">{a.text}</p>
                <p className="text-xs text-muted">{timeAgo(a.at)}</p>
              </li>
            ))}
          </ol>
        </Panel>
      </Reveal>
    </div>
  );
}
