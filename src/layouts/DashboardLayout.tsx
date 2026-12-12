import { Bell, LogOut, Search, TriangleAlert } from "lucide-react";
import { Suspense, useState, type FormEvent } from "react";
import { Link, Outlet, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { portal } from "@portal/config";
import { Avatar } from "@/components/common/Avatar";
import { Logo } from "@/components/common/Logo";
import { ScrollManager } from "@/components/common/ScrollManager";
import { ThemeToggle } from "@/components/common/ThemeToggle";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import { usePortalArea } from "@/hooks/usePortalArea";
import { PageFallback } from "@/components/common/PageFallback";
import { cn } from "@/lib/utils";
import { useData } from "@/modules/workspace/api";
import { ErrorBlock } from "@/modules/student/components/States";
import { designationNames, MeContext } from "@/portals/me";
import type { Me, Tab } from "@/portals/types";
import { usesBackend } from "@/services/auth";

/** How well a path matches an address: the longest one wins, so /people/approvals beats /people. */
const fit = (path: string, at: string) => (at === path || at.startsWith(`${path}/`) ? path.length : 0);
const tabFit = (tab: Tab, at: string) => Math.max(...[...tab.views.map((v) => v.to), ...(tab.also ?? [])].map((p) => fit(p, at)));
function best<T>(items: T[], rate: (item: T) => number): T | undefined {
  const top = Math.max(...items.map(rate));
  return top > 0 ? items.find((i) => rate(i) === top) : undefined;
}

function TabLink({ tab, active, bar }: { tab: Tab; active: boolean; bar?: boolean }) {
  const { icon: Icon, label, views } = tab;
  return (
    <Link
      to={views[0]!.to}
      aria-current={active ? "true" : undefined}
      className={cn(
        "flex items-center transition-colors",
        bar ? "flex-1 flex-col gap-1 px-1 py-2 text-[0.68rem] leading-tight font-semibold" : "gap-3 rounded-control px-3 py-3 text-[0.95rem]",
        active ? (bar ? "text-white" : "bg-ocean-dark font-semibold text-white") : "text-white/70 hover:text-white",
        !bar && !active && "hover:bg-white/8",
      )}
    >
      <span className={cn(bar && "grid h-7 w-12 place-items-center rounded-full", bar && active && "bg-ocean-dark")}>
        <Icon className="size-5 shrink-0" aria-hidden />
      </span>
      {label}
    </Link>
  );
}

function SearchBox() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [params] = useSearchParams();
  const to = `${portal.base}/search`;
  const current = pathname === to ? (params.get("q") ?? "") : "";
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const q = String(new FormData(e.currentTarget).get("q") ?? "").trim();
    if (q) navigate(`${to}?q=${encodeURIComponent(q)}`);
  };
  return (
    <form role="search" onSubmit={submit} className="relative min-w-0 flex-1 sm:max-w-md">
      <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" aria-hidden />
      <input
        key={current}
        type="search"
        name="q"
        defaultValue={current}
        aria-label="Search"
        placeholder="Search"
        className="h-10 w-full rounded-control border border-line bg-white pr-3 pl-9 text-sm placeholder:text-muted focus:border-ocean focus:outline-none"
      />
    </form>
  );
}

function NotificationBell() {
  const unread = useData<{ count: number }>(usesBackend ? "/notifications/unread" : null, { pollMs: 30_000 }).data?.count ?? 0;
  return (
    <Link
      to={`${portal.base}/notifications`}
      aria-label={unread ? `Notifications, ${unread} unread` : "Notifications"}
      className="relative grid size-10 shrink-0 place-items-center rounded-full border border-line bg-white text-ink hover:bg-frost"
    >
      <Bell className="size-[1.15rem]" aria-hidden />
      {unread > 0 && <span className="absolute -top-1 -right-1 grid h-5 min-w-5 place-items-center rounded-full bg-gold px-1 text-[0.68rem] font-bold text-abyss tabular-nums">{unread > 99 ? "99+" : unread}</span>}
    </Link>
  );
}

const practice: Me = { id: "demo", name: "Demo Student", role: "student", designation: "student", leads: [], mentors: [], works: [] };
const round = "grid size-10 shrink-0 place-items-center rounded-full border border-line bg-white text-ink hover:bg-frost";

/** Finds out who is signed in, then shows the portal. It asks again every 30 seconds, so a new team lead gets the tab without signing in again. */
export function DashboardLayout() {
  usePortalArea();
  const { session, signOut } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const state = useData<Me>(usesBackend && session ? "/me" : null, { pollMs: 30_000 });

  // RequireSession (inside the outlet) sends signed-out visitors to /login.
  if (!session) return <Outlet />;

  const handleSignOut = () => {
    signOut();
    toast({ title: "Signed out", tone: "info" });
    navigate("/login");
  };
  const me = usesBackend ? state.data : practice;
  if (!me) {
    return (
      <div className="mx-auto max-w-lg px-5 py-24">
        {state.error ? (
          <>
            <ErrorBlock error={state.error} onRetry={state.refresh} />
            <button type="button" onClick={handleSignOut} className="mx-auto mt-5 block text-sm font-semibold text-ocean hover:underline">
              Go to sign in
            </button>
          </>
        ) : (
          <PageFallback />
        )}
      </div>
    );
  }

  return <Shell me={me} practice={session.simulated} onSignOut={handleSignOut} />;
}

/** Portal shell: the tabs (a side menu, or a bottom bar on small screens) and the views of the open tab. */
function Shell({ me, practice: simulated, onSignOut }: { me: Me; practice: boolean; onSignOut: () => void }) {
  const { pathname } = useLocation();
  const tabs = portal.tabs(me);
  // A detail page (one task, one project) stays under the tab and view it was opened from.
  const here = tabs.flatMap((t) => t.views.map((v) => ({ tab: t.label, view: v.to }))).find((x) => x.view === pathname);
  const [last, setLast] = useState(here);
  if (here && here.view !== last?.view) setLast(here);
  const from = here ?? last;
  const tab = tabs.find((t) => t.label === from?.tab) ?? best(tabs, (t) => tabFit(t, pathname));
  const view = tab?.views.find((v) => v.to === from?.view) ?? (tab && best(tab.views, (v) => fit(v.to, pathname)));
  const initials = me.name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2);

  return (
    <MeContext.Provider value={me}>
      <div className="min-h-screen bg-cloud">
        <ScrollManager resetOnNavigate />
        <aside className="fixed inset-y-0 left-0 z-40 hidden w-56 flex-col bg-navy text-white lg:flex print:hidden">
          <div className="flex h-16 shrink-0 items-center px-5">
            <Logo tone="light" compact />
          </div>
          <nav aria-label="Portal" className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
            {tabs.map((t) => (
              <TabLink key={t.label} tab={t} active={t === tab} />
            ))}
          </nav>
          <div className="flex shrink-0 items-center gap-3 border-t border-white/10 p-4">
            <Avatar initials={initials} hue={226} size="sm" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold">{me.name}</p>
              <p className="truncate text-xs text-white/60">{designationNames[me.designation]}</p>
            </div>
            <button type="button" onClick={onSignOut} className="rounded-control p-2 text-white/70 hover:bg-white/10 hover:text-white" aria-label="Sign out" title="Sign out">
              <LogOut className="size-4" />
            </button>
          </div>
        </aside>

        <div className="lg:pl-56 print:pl-0">
          {simulated && (
            <div role="note" className="flex items-center gap-2 bg-amber/10 px-5 py-2 text-xs text-amber sm:px-8 print:hidden">
              <TriangleAlert className="size-3.5 shrink-0" aria-hidden />
              Practice mode: simulated sign-in and sample data. Nothing is saved.
            </div>
          )}
          <header className="sticky top-0 z-30 border-b border-line bg-white/85 backdrop-blur print:hidden">
            <div className="flex h-16 items-center gap-3 px-4 sm:px-8">
              <SearchBox />
              <div className="ml-auto flex items-center gap-2">
                <ThemeToggle className="border-line bg-white text-ink hover:bg-frost" />
                <NotificationBell />
                <button type="button" onClick={onSignOut} className={cn(round, "lg:hidden")} aria-label="Sign out">
                  <LogOut className="size-4" />
                </button>
              </div>
            </div>
            {tab && tab.views.length > 1 && (
              <nav aria-label={tab.label} className="overflow-x-auto px-2 sm:px-6">
                <ul className="flex min-w-max">
                  {tab.views.map((v) => (
                    <li key={v.to}>
                      <Link
                        to={v.to}
                        aria-current={v === view ? "page" : undefined}
                        className={cn("block border-b-2 px-3 py-2.5 text-sm font-semibold transition-colors", v === view ? "border-ocean text-ocean" : "border-transparent text-muted hover:text-ink")}
                      >
                        {v.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            )}
          </header>
          <main id="main" className="overflow-x-clip px-4 pt-8 pb-28 sm:px-8 lg:pb-16 print:p-0">
            <Suspense fallback={<PageFallback />}>
              <Outlet />
            </Suspense>
          </main>
        </div>
        <nav aria-label="Portal" className="fixed inset-x-0 bottom-0 z-40 flex bg-navy pb-[env(safe-area-inset-bottom)] lg:hidden print:hidden">
          {tabs.map((t) => (
            <TabLink key={t.label} tab={t} active={t === tab} bar />
          ))}
        </nav>
      </div>
    </MeContext.Provider>
  );
}
