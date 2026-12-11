import { Award, BadgeCheck, FileBadge, Sparkles } from "lucide-react";
import { useState } from "react";
import { PortalPage } from "@/components/portal/PortalPage";
import { cn, formatDate } from "@/lib/utils";
import { EmptyBlock, Query } from "../components/States";
import { useStudentData } from "../hooks/useStudentData";
import type { StudentAchievement } from "../types";

const icons: Record<StudentAchievement["kind"], typeof Award> = {
  Certificate: FileBadge,
  Badge: BadgeCheck,
  Award: Award,
  Contribution: Sparkles,
};

/** /student/achievements */
export default function AchievementsPage() {
  const state = useStudentData((api) => api.listAchievements());
  const [kind, setKind] = useState<StudentAchievement["kind"] | "all">("all");
  return (
    <PortalPage
      title="Achievements"
      subtitle="Certificates, badges, awards and contributions you have earned."
    >
      <Query state={state} label="Loading achievements">
        {(list) => {
          const kinds = ["all", ...new Set(list.map((a) => a.kind))] as const;
          const shown = list.filter((a) => kind === "all" || a.kind === kind);
          return (
            <>
              <div
                role="group"
                aria-label="Filter by type"
                className="mb-6 flex flex-wrap gap-2"
              >
                {kinds.map((k) => (
                  <button
                    key={k}
                    type="button"
                    aria-pressed={kind === k}
                    onClick={() => setKind(k as typeof kind)}
                    className={cn(
                      "rounded-full border px-3.5 py-1.5 text-sm font-medium capitalize",
                      kind === k
                        ? "border-gold bg-gold text-abyss"
                        : "border-line bg-white",
                    )}
                  >
                    {k}
                  </button>
                ))}
              </div>
              {shown.length === 0 ? (
                <EmptyBlock
                  title="Nothing here yet"
                  text="Finish tasks and join events to earn more."
                />
              ) : (
                <ol className="relative space-y-5 border-l border-line pl-8">
                  {shown.map((a) => {
                    const Icon = icons[a.kind];
                    return (
                      <li key={a.id} className="relative">
                        <span className="absolute -left-[3.2rem] grid size-9 place-items-center rounded-full bg-gold text-abyss">
                          <Icon className="size-4" aria-hidden />
                        </span>
                        <div className="rounded-card border border-line bg-white p-4 shadow-soft">
                          <p className="text-xs font-semibold tracking-wider text-amber uppercase">
                            {a.kind} · {formatDate(a.awardedAt)}
                          </p>
                          <h2 className="mt-1 font-semibold">{a.title}</h2>
                          <p className="mt-1 text-sm text-muted">
                            {a.description}
                          </p>
                          {a.projectTitle && (
                            <p className="mt-2 text-xs text-muted">
                              Project: {a.projectTitle}
                            </p>
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ol>
              )}
            </>
          );
        }}
      </Query>
    </PortalPage>
  );
}
