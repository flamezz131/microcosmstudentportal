import { motion } from "motion/react";
import { ArrowRight, CircleDashed } from "lucide-react";
import type { ReactNode } from "react";
import { DemoBadge } from "@/components/ui/badge";
import { useAuth } from "@/context/AuthContext";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { fadeUp, stagger } from "@/lib/motion";

export interface DashboardConfig {
  title: string;
  greeting: string;
  focusQuestion: string;
  nextActions: { title: string; meta: string }[];
  tiles: { label: string; value: string; note: string }[];
  upcoming: string[];
  aside?: ReactNode;
}

/**
 * Shared welcome page for the three role dashboards. Follows the blueprint's rule:
 * show each person the next useful action first. All figures are sample data.
 */
export function DashboardHome({ config }: { config: DashboardConfig }) {
  const { session } = useAuth();
  useDocumentTitle(config.title);
  const hour = new Date().getHours();
  const part = hour < 12 ? "morning" : hour < 17 ? "afternoon" : "evening";

  return (
    <motion.div
      initial="hidden"
      animate="show"
      variants={stagger(0.07)}
      className="mx-auto max-w-6xl"
    >
      <motion.div variants={fadeUp}>
        <p className="text-sm text-muted">Good {part},</p>
        <h1 className="mt-1 text-[clamp(1.8rem,3.4vw,2.6rem)] font-bold">
          {session?.name ?? config.title}
        </h1>
        <p className="mt-2 max-w-2xl text-muted">{config.greeting}</p>
      </motion.div>

      <motion.section
        variants={fadeUp}
        className="mt-8 rounded-card bg-[linear-gradient(120deg,var(--color-navy)_0%,var(--color-tide)_55%,var(--color-ocean)_130%)] p-6 text-white shadow-lift sm:p-8"
        aria-labelledby="focus-title"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="focus-title" className="text-xl font-bold">
            {config.focusQuestion}
          </h2>
          <DemoBadge light />
        </div>
        <ul className="mt-5 divide-y divide-white/10">
          {config.nextActions.map((a) => (
            <li key={a.title} className="flex items-center gap-4 py-3.5">
              <CircleDashed className="size-5 shrink-0 text-glow" aria-hidden />
              <div className="flex-1">
                <p className="font-medium">{a.title}</p>
                <p className="text-sm text-white/60">{a.meta}</p>
              </div>
              <ArrowRight className="size-4 text-white/50" aria-hidden />
            </li>
          ))}
        </ul>
      </motion.section>

      <motion.div
        variants={fadeUp}
        className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        {config.tiles.map((t) => (
          <div
            key={t.label}
            className="rounded-card border border-line bg-white p-5 shadow-soft"
          >
            <p className="text-sm text-muted">{t.label}</p>
            <p className="mt-2 font-display text-3xl font-bold">{t.value}</p>
            <p className="mt-1 text-xs text-muted">{t.note}</p>
          </div>
        ))}
      </motion.div>

      <motion.section
        variants={fadeUp}
        className="mt-6 grid gap-6 lg:grid-cols-[1.4fr_1fr]"
      >
        <div className="rounded-card border border-line bg-white p-6 shadow-soft">
          <h2 className="text-lg font-bold">Coming in the next phase</h2>
          <p className="mt-1 text-sm text-muted">
            These workspaces will connect to the FastAPI backend with real
            permissions.
          </p>
          <ul className="mt-5 grid gap-3 sm:grid-cols-2">
            {config.upcoming.map((u) => (
              <li
                key={u}
                className="flex items-center gap-2.5 rounded-[10px] bg-cloud px-3.5 py-3 text-sm"
              >
                <span className="size-1.5 rounded-full bg-aqua" aria-hidden />
                {u}
              </li>
            ))}
          </ul>
        </div>
        {config.aside ?? (
          <div className="rounded-card border border-dashed border-glow bg-frost/50 p-6">
            <h2 className="text-lg font-bold">
              Sustainability Intelligence AI
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              The privately hosted assistant will answer questions within your
              permissions, cite its sources and never take actions without your
              confirmation. It will be connected after the portal workflows are
              in place.
            </p>
          </div>
        )}
      </motion.section>
    </motion.div>
  );
}
