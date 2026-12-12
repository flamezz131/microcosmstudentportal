import { Bell, CheckCheck, FileText, FolderKanban, ListChecks, Server, UserRound } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { portal } from "@portal/config";
import { PortalPage } from "@/components/portal/PortalPage";
import { Button } from "@/components/ui/button";
import { Panel } from "@/modules/student/components/Panel";
import { EmptyBlock, Query } from "@/modules/student/components/States";
import { timeAgo } from "@/modules/student/services/dates";
import { cn } from "@/lib/utils";
import { save, useData } from "../api";
import type { PortalNotification, SearchHit } from "../types";

/** Notifications for mentors and admins. Students have their own page with the same data. */
export function NotificationsPage() {
  const state = useData<PortalNotification[]>("/notifications", { pollMs: 30_000 });
  const navigate = useNavigate();
  const [unreadOnly, setUnreadOnly] = useState(false);
  const open = async (n: PortalNotification) => {
    if (!n.read) await save("PATCH", `/notifications/${n.id}/read`).catch(() => undefined);
    if (n.link) navigate(portal.base + n.link);
  };
  return (
    <PortalPage
      title="Notifications"
      subtitle="Reviews, deadlines, blockers and account requests."
      actions={
        <Button size="sm" variant="secondary" onClick={() => void save("POST", "/notifications/read-all").catch(() => undefined)}>
          <CheckCheck aria-hidden /> Mark all as read
        </Button>
      }
    >
      <Query state={state} label="Loading notifications">
        {(all) => {
          const shown = all.filter((n) => !unreadOnly || !n.read);
          return (
            <>
              <label className="mb-4 flex items-center gap-2 text-sm">
                <input type="checkbox" className="size-4 accent-[var(--color-ocean)]" checked={unreadOnly} onChange={(e) => setUnreadOnly(e.target.checked)} /> Show unread only
              </label>
              {shown.length === 0 ? (
                <EmptyBlock title="You are all caught up" />
              ) : (
                <ul className="divide-y divide-line overflow-hidden rounded-card border border-line bg-white shadow-soft">
                  {shown.map((n) => (
                    <li key={n.id}>
                      <button type="button" onClick={() => void open(n)} className={cn("flex w-full items-start gap-4 p-4 text-left hover:bg-frost/50", !n.read && "bg-frost/60")}>
                        <span className="grid size-9 shrink-0 place-items-center rounded-full bg-frost text-ocean">
                          <Bell className="size-4" aria-hidden />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-sm font-semibold">
                            {n.title}
                            {!n.read && <span className="sr-only"> (unread)</span>}
                          </span>
                          <span className="block text-sm text-muted">{n.body}</span>
                          <span className="block text-xs text-muted">{timeAgo(n.createdAt)}</span>
                        </span>
                        {!n.read && <span className="mt-2 size-2 shrink-0 rounded-full bg-gold" aria-hidden />}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </>
          );
        }}
      </Query>
    </PortalPage>
  );
}

const hitIcons = { project: FolderKanban, person: UserRound, task: ListChecks, document: FileText };
const hitTitles = { project: "Projects", person: "People", task: "Tasks", document: "Documents" };

/** /<role>/search?q=... Finds only what the person may already see. */
export function SearchPage() {
  const [params] = useSearchParams();
  const q = (params.get("q") ?? "").trim();
  const state = useData<SearchHit[]>(q.length >= 2 ? `/search?q=${encodeURIComponent(q.slice(0, 80))}` : null);
  return (
    <PortalPage title="Search" subtitle={q ? `Results for “${q}”` : "Type in the search box at the top of the page."}>
      {q.length === 1 && <p className="text-sm text-muted">Type at least two letters.</p>}
      {q.length >= 2 && (
        <Query state={state} label="Searching">
          {(hits) =>
            hits.length === 0 ? (
              <EmptyBlock title="Nothing found" text="Try another word, a name, a skill or part of a title." />
            ) : (
              <div className="space-y-6">
                {(["project", "person", "task", "document"] as const).map((type) => {
                  const list = hits.filter((h) => h.type === type);
                  const Icon = hitIcons[type];
                  return list.length === 0 ? null : (
                    <Panel key={type} title={hitTitles[type]}>
                      <ul className="divide-y divide-line">
                        {list.map((h) => (
                          <li key={h.path}>
                            <Link to={portal.base + h.path} className="group flex items-center gap-3.5 py-2.5">
                              <Icon className="size-4 shrink-0 text-ocean" aria-hidden />
                              <span className="min-w-0">
                                <span className="block text-sm font-semibold group-hover:text-ocean">{h.title}</span>
                                <span className="block text-xs text-muted">{h.meta}</span>
                              </span>
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </Panel>
                  );
                })}
              </div>
            )
          }
        </Query>
      )}
    </PortalPage>
  );
}

/** Shown in practice mode, where there is no shared database for these screens to read. */
export function NeedsServer() {
  return (
    <PortalPage title="This screen needs the portal server">
      <Panel>
        <div className="flex gap-4">
          <Server className="mt-1 size-6 shrink-0 text-ocean" aria-hidden />
          <div className="space-y-3 text-sm">
            <p>You are in practice mode, which only has sample data for one student. Projects, reviews and accounts are shared between people, so they need the server and its database.</p>
            <p>
              Stop the current server, then run <code className="rounded bg-frost px-1.5 py-0.5 font-mono">npm run portal</code> in the project folder. It starts the server, adds sample accounts and opens the portal in server mode.
            </p>
          </div>
        </div>
      </Panel>
    </PortalPage>
  );
}
