import { LogOut, Menu, TriangleAlert, X } from "lucide-react";
import { Suspense, useState } from "react";
import { Link, Outlet, useNavigate } from "react-router-dom";
import { Avatar } from "@/components/common/Avatar";
import { Logo } from "@/components/common/Logo";
import { ScrollManager } from "@/components/common/ScrollManager";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import { portalNav, roleLabels } from "@/data/portal";
import { PageFallback } from "@/layouts/PublicLayout";
import { cn } from "@/lib/utils";

/** Portal shell: left navigation rail (per role), top bar, and a clear "simulated session" notice. */
export function DashboardLayout() {
  const { session, signOut } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [railOpen, setRailOpen] = useState(false);

  if (!session) {
    // RequireRole (inside the outlet) redirects to /login.
    return <Outlet />;
  }

  const nav = portalNav[session.role];
  const handleSignOut = () => {
    signOut();
    toast({ title: "Signed out", description: "Your demo session has ended.", tone: "info" });
    navigate("/login");
  };

  const rail = (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center justify-between px-5">
        <Link to="/" aria-label="Back to the public website">
          <Logo tone="light" />
        </Link>
        <button className="rounded p-1 text-white/70 hover:text-white lg:hidden" onClick={() => setRailOpen(false)} aria-label="Close navigation">
          <X className="size-5" />
        </button>
      </div>
      <p className="px-5 pt-4 text-[0.68rem] font-semibold tracking-[0.16em] text-glow uppercase">{roleLabels[session.role]} workspace</p>
      <nav aria-label="Portal" className="mt-3 flex-1 space-y-0.5 px-3">
        {nav.map(({ label, icon: Icon, ready }) => (
          <button
            key={label}
            onClick={() => !ready && toast({ title: `${label} is coming next`, description: "This workspace is planned for the next development phase.", tone: "info" })}
            aria-current={ready ? "page" : undefined}
            className={cn(
              "flex w-full items-center gap-3 rounded-[10px] px-3 py-2.5 text-left text-sm transition-colors",
              ready ? "bg-white/10 font-semibold text-white" : "text-white/65 hover:bg-white/5 hover:text-white",
            )}
          >
            <Icon className="size-[18px]" aria-hidden />
            <span className="flex-1">{label}</span>
            {!ready && <span className="rounded-full bg-white/8 px-1.5 py-0.5 text-[0.6rem] tracking-wide text-white/50 uppercase">Soon</span>}
          </button>
        ))}
      </nav>
      <div className="m-3 flex items-center gap-3 rounded-[12px] bg-white/6 p-3">
        <Avatar initials={session.name.split(" ").map((w) => w[0]).join("").slice(0, 2)} hue={150} size="sm" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-white">{session.name}</p>
          <p className="truncate text-xs text-white/55">{session.email}</p>
        </div>
        <button onClick={handleSignOut} className="rounded-md p-2 text-white/70 hover:bg-white/10 hover:text-white" aria-label="Sign out">
          <LogOut className="size-4" />
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-cloud">
      <ScrollManager resetOnNavigate />
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 bg-abyss lg:block">{rail}</aside>
      {railOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/40" onClick={() => setRailOpen(false)} aria-hidden />
          <aside className="absolute inset-y-0 left-0 w-72 bg-abyss">{rail}</aside>
        </div>
      )}
      <div className="lg:pl-64">
        <div role="note" className="flex items-center gap-2 bg-amber/10 px-5 py-2 text-xs text-amber sm:px-8">
          <TriangleAlert className="size-3.5 shrink-0" aria-hidden />
          Demonstration portal: simulated sign-in and sample data. Production authentication and authorization will be enforced by the backend.
        </div>
        <header className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b border-line bg-white/85 px-5 backdrop-blur sm:px-8">
          <button className="rounded-md p-2 hover:bg-frost lg:hidden" onClick={() => setRailOpen(true)} aria-label="Open navigation">
            <Menu className="size-5" />
          </button>
          <p className="text-sm text-muted">
            Sustainability Intelligence <span className="text-line">/</span> <span className="font-medium text-ink">{roleLabels[session.role]}</span>
          </p>
        </header>
        <main id="main" className="px-5 py-8 sm:px-8 lg:py-10">
          <Suspense fallback={<PageFallback />}>
            <Outlet />
          </Suspense>
        </main>
      </div>
    </div>
  );
}
