import { Crown, Lock, Trophy } from "lucide-react";
import { PortalPage } from "@/components/portal/PortalPage";
import { sampleBadges, sampleLeaders } from "@/data/studentPortal";
import { cn } from "@/lib/utils";

export default function LeaderboardPage() {
  const max = Math.max(...sampleLeaders.map((l) => l.points));
  return (
    <PortalPage
      title="Badges and leaderboard"
      subtitle="Earn points by finishing tasks and sending updates. Friendly competition, not pressure."
    >
      <div className="grid gap-6 lg:grid-cols-[1.1fr_1fr]">
        <section
          aria-label="Leaderboard"
          className="rounded-card border border-line bg-white p-5 shadow-soft sm:p-6"
        >
          <h2 className="flex items-center gap-2 text-lg font-bold">
            <Trophy className="size-5 text-gold" aria-hidden /> This month
          </h2>
          <ol className="mt-4 space-y-3">
            {sampleLeaders.map((l, i) => (
              <li
                key={l.name}
                className={cn(
                  "rounded-[10px] p-3",
                  l.isYou ? "bg-gold/20 ring-1 ring-gold" : "bg-cloud",
                )}
              >
                <div className="flex items-center gap-3">
                  <span className="grid size-7 shrink-0 place-items-center rounded-full bg-white text-sm font-bold ring-1 ring-line">
                    {i === 0 ? (
                      <Crown className="size-4 text-gold" aria-hidden />
                    ) : (
                      i + 1
                    )}
                  </span>
                  <span className="min-w-0 flex-1 truncate text-sm font-semibold">
                    {l.name}
                  </span>
                  <span className="text-sm font-bold tabular-nums">
                    {l.points} pts
                  </span>
                </div>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white">
                  <div
                    className="h-full rounded-full bg-ocean"
                    style={{ width: `${(l.points / max) * 100}%` }}
                  />
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section
          aria-label="Badges"
          className="h-fit rounded-card border border-line bg-white p-5 shadow-soft sm:p-6"
        >
          <h2 className="text-lg font-bold">Your badges</h2>
          <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {sampleBadges.map((b) => (
              <li
                key={b.id}
                className={cn(
                  "flex flex-col items-center rounded-card border p-3 text-center",
                  b.earned
                    ? "border-gold bg-gold/10"
                    : "border-dashed border-line opacity-70",
                )}
              >
                <span
                  className={cn(
                    "grid size-12 place-items-center rounded-full",
                    b.earned ? "bg-gold text-abyss" : "bg-frost text-muted",
                  )}
                >
                  {b.earned ? (
                    <Trophy className="size-5" aria-hidden />
                  ) : (
                    <Lock className="size-5" aria-hidden />
                  )}
                </span>
                <p className="mt-2 text-sm font-semibold">{b.title}</p>
                <p className="mt-0.5 text-[0.7rem] leading-snug text-muted">
                  {b.hint}
                </p>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </PortalPage>
  );
}
