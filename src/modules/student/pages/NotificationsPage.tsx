import {
  Bell,
  CalendarDays,
  CheckCheck,
  MessageSquareText,
  Award,
  ListChecks,
  Flag,
  FolderKanban,
} from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { PortalPage } from "@/components/portal/PortalPage";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { EmptyBlock, Query } from "../components/States";
import { useStudentData } from "../hooks/useStudentData";
import { studentApi } from "../services";
import { timeAgo } from "../services/dates";
import type { NotificationType, PortalNotification } from "../types";

const icons: Partial<Record<NotificationType, typeof Bell>> = {
  task_assigned: ListChecks,
  task_due_soon: ListChecks,
  task_overdue: ListChecks,
  feedback_received: MessageSquareText,
  task_approved: ListChecks,
  changes_requested: MessageSquareText,
  milestone_due: Flag,
  event_deadline: CalendarDays,
  event_new: CalendarDays,
  achievement_earned: Award,
  project_update: FolderKanban,
};

/** /student/notifications. Checks for new notifications every 30 seconds while open. */
export default function NotificationsPage() {
  const state = useStudentData((api) => api.listNotifications(), [], {
    pollMs: 30_000,
  });
  const [filter, setFilter] = useState<"all" | "unread">("all");
  const navigate = useNavigate();

  const open = async (n: PortalNotification) => {
    if (!n.read)
      await studentApi.markNotificationRead(n.id).catch(() => undefined);
    // Practice data already names the portal; the server sends the part after it.
    if (n.link) navigate(n.link.startsWith("/student/") ? n.link : `/student${n.link}`);
  };

  return (
    <PortalPage
      title="Notifications"
      subtitle="News about your tasks, feedback, events and achievements."
      actions={
        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={() => void studentApi.markAllNotificationsRead()}
        >
          <CheckCheck aria-hidden /> Mark all as read
        </Button>
      }
    >
      <Query state={state} label="Loading notifications">
        {(all) => {
          const unread = all.filter((n) => !n.read).length;
          const shown = filter === "unread" ? all.filter((n) => !n.read) : all;
          return (
            <>
              <div
                role="group"
                aria-label="Filter notifications"
                className="mb-5 flex gap-2"
              >
                {(["all", "unread"] as const).map((f) => (
                  <button
                    key={f}
                    type="button"
                    aria-pressed={filter === f}
                    onClick={() => setFilter(f)}
                    className={cn(
                      "rounded-full border px-3.5 py-1.5 text-sm font-medium capitalize",
                      filter === f
                        ? "border-gold bg-gold text-abyss"
                        : "border-line bg-white",
                    )}
                  >
                    {f}
                    {f === "unread" && ` (${unread})`}
                  </button>
                ))}
              </div>
              {shown.length === 0 ? (
                <EmptyBlock
                  title={
                    filter === "unread"
                      ? "You are all caught up"
                      : "No notifications yet"
                  }
                />
              ) : (
                <ul className="space-y-3">
                  {shown.map((n) => {
                    const Icon = icons[n.type] ?? Bell;
                    return (
                      <li key={n.id}>
                        <button
                          type="button"
                          onClick={() => void open(n)}
                          className={cn(
                            "flex w-full items-start gap-4 rounded-card border p-4 text-left shadow-soft transition hover:border-gold/60",
                            n.read
                              ? "border-line bg-white"
                              : "border-gold/50 bg-gold/10",
                          )}
                        >
                          <span className="mt-0.5 grid size-9 shrink-0 place-items-center rounded-full bg-frost text-ocean">
                            <Icon className="size-4" aria-hidden />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="flex items-center gap-2">
                              <span className="font-semibold">{n.title}</span>
                              {!n.read && (
                                <span className="rounded-full bg-gold px-2 py-0.5 text-[0.65rem] font-bold text-abyss uppercase">
                                  New
                                </span>
                              )}
                            </span>
                            <span className="mt-0.5 block text-sm text-muted">
                              {n.body}
                            </span>
                            <span className="mt-1 block text-xs text-muted">
                              {timeAgo(n.createdAt)}
                            </span>
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </>
          );
        }}
      </Query>
    </PortalPage>
  );
}
