import { LogOut, Menu, TriangleAlert, X } from "lucide-react";
import { Suspense, useState } from "react";
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import { Avatar } from "@/components/common/Avatar";
import { Logo } from "@/components/common/Logo";
import { ScrollManager } from "@/components/common/ScrollManager";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import { portalNav, roleLabels } from "@/data/portal";
import type { LucideIcon } from "lucide-react";
import { PageFallback } from "@/layouts/PublicLayout";
import { cn } from "@/lib/utils";

type NavItemData = {
  label: string;
  icon: LucideIcon;
  ready: boolean;
  to?: string;
};

/** One menu entry. Entries with a `to` open a page; the others show a "coming next" note. Used by the bottom bar and the small-screen drawer. */
function NavEntry({
  item,
  variant,
  pathname,
  onSoon,
}: {
  item: NavItemData;
  variant: "dock" | "rail";
  pathname: string;
  onSoon: (label: string) => void;
}) {
  const { label, icon: Icon, ready, to } = item;
  const active = to ? pathname === to : ready;
  const dock = variant === "dock";
  const className = cn(
    "flex shrink-0 items-center transition-colors",
    dock
      ? "gap-2 rounded-xl px-3 py-2.5 text-sm"
      : "w-full gap-3 rounded-[10px] px-3 py-2.5 text-left text-sm",
    active
      ? dock
        ? "bg-white/15 font-semibold text-white"
        : "bg-white/10 font-semibold text-white"
      : dock
        ? "text-white/75 hover:bg-white/10 hover:text-white"
        : "text-white/65 hover:bg-white/5 hover:text-white",
  );
  const content = (
    <>
      <Icon className="size-[18px] shrink-0" aria-hidden />
      <span
        className={cn(
          dock ? (active ? "inline" : "hidden 2xl:inline") : "flex-1",
        )}
      >
        {label}
      </span>
      {!dock && !ready && (
        <span className="rounded-full bg-white/8 px-1.5 py-0.5 text-[0.6rem] tracking-wide text-white/50 uppercase">
          Soon
        </span>
      )}
    </>
  );
  const title = ready ? label : `${label} (coming soon)`;
  if (to) {
    return (
      <Link
        to={to}
        aria-current={active ? "page" : undefined}
        title={title}
        className={className}
      >
        {content}
      </Link>
    );
  }
  return (
    <button
      type="button"
      onClick={() => !ready && onSoon(label)}
      aria-current={active ? "page" : undefined}
      title={title}
      className={className}
    >
      {content}
    </button>
  );
}

/** Portal shell: bottom menu bar (per role, drawer on small screens), top bar, and a clear "simulated session" notice. */
export function DashboardLayout() {
  const { session, signOut } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [railOpen, setRailOpen] = useState(false);

  if (!session) {
    // RequireRole (inside the outlet) redirects to /login.
    return <Outlet />;
  }

  const nav = portalNav[session.role];
  const soon = (label: string) =>
    toast({
      title: `${label} is coming next`,
      description: "This workspace is planned for the next development phase.",
      tone: "info",
    });
  const handleSignOut = () => {
    signOut();
    toast({
      title: "Signed out",
      description: "Your demo session has ended.",
      tone: "info",
    });
    navigate("/login");
  };

  const rail = (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center justify-between px-5">
        <Link to="/" aria-label="Back to the public website">
          <Logo tone="light" />
        </Link>
        <button
          className="rounded p-1 text-white/70 hover:text-white lg:hidden"
          onClick={() => setRailOpen(false)}
          aria-label="Close navigation"
        >
          <X className="size-5" />
        </button>
      </div>
      <p className="px-5 pt-4 text-[0.68rem] font-semibold tracking-[0.16em] text-glow uppercase">
        {roleLabels[session.role]} workspace
      </p>
      <nav aria-label="Portal" className="mt-3 flex-1 space-y-0.5 px-3">
        {nav.map((item) => (
          <NavEntry
            key={item.label}
            item={item}
            variant="rail"
            pathname={location.pathname}
            onSoon={soon}
          />
        ))}
      </nav>
      <div className="m-3 flex items-center gap-3 rounded-[12px] bg-transparent p-3">
        <Avatar
          initials={session.name
            .split(" ")
            .map((w) => w[0])
            .join("")
            .slice(0, 2)}
          hue={150}
          size="sm"
        />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-white">
            {session.name}
          </p>
          <p className="truncate text-xs text-white/55">{session.email}</p>
        </div>
        <button
          onClick={handleSignOut}
          className="rounded-md p-2 text-white/70 hover:bg-white/10 hover:text-white"
          aria-label="Sign out"
        >
          <LogOut className="size-4" />
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen overflow-x-clip bg-cloud">
      <ScrollManager resetOnNavigate />
      {/* Bottom menu: frosted and see-through, like the website menu bar */}
      <nav
        aria-label="Portal"
        className="pointer-events-none fixed inset-x-0 bottom-3 z-40 flex justify-center px-3 print:hidden"
      >
        <div className="pointer-events-auto flex max-w-full items-center gap-1 overflow-x-auto rounded-2xl border border-white/10 bg-navy/55 p-1.5 shadow-lift backdrop-blur-xl">
          {nav.map((item) => (
            <NavEntry
              key={item.label}
              item={item}
              variant="dock"
              pathname={location.pathname}
              onSoon={soon}
            />
          ))}
          <span className="mx-1.5 h-6 w-px bg-white/15" aria-hidden />
          <Avatar
            initials={session.name
              .split(" ")
              .map((w) => w[0])
              .join("")
              .slice(0, 2)}
            hue={150}
            size="sm"
          />
          <button
            onClick={handleSignOut}
            className="rounded-xl p-2.5 text-white/75 transition-colors hover:bg-white/10 hover:text-white"
            aria-label="Sign out"
            title="Sign out"
          >
            <LogOut className="size-4" />
          </button>
        </div>
      </nav>
      {railOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-black/40"
            onClick={() => setRailOpen(false)}
            aria-hidden
          />
          <aside className="absolute inset-y-0 left-0 w-72 bg-abyss">
            {rail}
          </aside>
        </div>
      )}
      <div>
        <div
          role="note"
          className="flex items-center gap-2 bg-amber/10 px-5 py-2 text-xs text-amber sm:px-8 print:hidden"
        >
          <TriangleAlert className="size-3.5 shrink-0" aria-hidden />
          {session?.simulated === false
            ? "Signed in through the portal server."
            : "Demonstration portal: simulated sign-in and sample data. Production authentication and authorization will be enforced by the backend."}
        </div>
        <header className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b border-line bg-white/85 px-5 backdrop-blur sm:px-8 print:hidden">
          <button
            className="rounded-md p-2 hover:bg-frost lg:hidden"
            onClick={() => setRailOpen(true)}
            aria-label="Open navigation"
          >
            <Menu className="size-5" />
          </button>
          <Link
            to="/"
            aria-label="Back to the public website"
            className="hidden shrink-0 lg:block"
          >
            <Logo tone="dark" />
          </Link>
          <span className="hidden h-6 w-px bg-line lg:block" aria-hidden />
          <p className="text-sm text-muted">
            Sustainability Intelligence <span className="text-line">/</span>{" "}
            <span className="font-medium text-ink">
              {roleLabels[session.role]}
            </span>
          </p>
        </header>
        <main id="main" className="px-5 pt-8 pb-28 sm:px-8 lg:pt-10 lg:pb-32">
          <Suspense fallback={<PageFallback />}>
            <Outlet />
          </Suspense>
        </main>
      </div>
    </div>
  );
}
