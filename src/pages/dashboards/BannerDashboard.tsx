import { motion } from "motion/react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import type { ReactNode } from "react";
import { CountUp } from "@/components/animations/CountUp";
import { Reveal, Stagger, StaggerItem } from "@/components/animations/Reveal";
import { Avatar } from "@/components/common/Avatar";
import { Announcements } from "@/components/portal/Announcements";
import { DemoBadge } from "@/components/ui/badge";
import { useAuth } from "@/context/AuthContext";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { easeOut, fadeUp, inView, stagger } from "@/lib/motion";
import type { DashboardConfig } from "@/pages/dashboards/DashboardHome";

export interface StudentProfile {
  headline: string;
  skills: string[];
  projects: { title: string; to: string; role: string }[];
}

export interface ProgressItem {
  label: string;
  percent: number;
  note: string;
}

/** Ring that draws itself to `percent`. */
function ProgressRing({ item, index }: { item: ProgressItem; index: number }) {
  const r = 52;
  return (
    <div className="flex flex-col items-center text-center">
      <div className="relative size-36">
        <svg
          viewBox="0 0 120 120"
          className="relative size-full -rotate-90"
          aria-hidden
        >
          <circle
            cx="60"
            cy="60"
            r={r}
            fill="none"
            stroke="white"
            strokeOpacity="0.12"
            strokeWidth="8"
          />
          <motion.circle
            cx="60"
            cy="60"
            r={r}
            fill="none"
            stroke="var(--color-gold)"
            strokeWidth="8"
            strokeLinecap="round"
            initial={{ pathLength: 0 }}
            whileInView={{ pathLength: item.percent / 100 }}
            viewport={inView}
            transition={{
              duration: 1.6,
              ease: easeOut,
              delay: 0.2 + index * 0.12,
            }}
          />
        </svg>
        <p className="absolute inset-0 grid place-items-center font-display text-3xl font-bold text-white tabular-nums">
          <span>
            <CountUp value={item.percent} suffix="%" duration={1.6} />
          </span>
        </p>
      </div>
      <p className="mt-4 text-sm font-semibold text-white">{item.label}</p>
      <p className="mt-1 text-xs text-white/60">{item.note}</p>
    </div>
  );
}

/**
 * Student dashboard in a "banner" layout: a photo banner with the greeting, four figure cards that
 * overlap the banner's bottom edge, dark cards for the next actions, and a row of workspace tiles.
 * It reads the same config as DashboardHome, so the data does not change.
 */
export function BannerDashboard({
  config,
  children,
}: {
  config: Omit<DashboardConfig, "nextActions"> & {
    nextActions: { title: string; meta: string; to?: string }[];
    progress?: ProgressItem[];
    profile?: StudentProfile;
  };
  /** Extra sections shown after "What should I do next?". */
  children?: ReactNode;
}) {
  const { session } = useAuth();
  useDocumentTitle(config.title);
  const hour = new Date().getHours();
  const part = hour < 12 ? "morning" : hour < 17 ? "afternoon" : "evening";

  return (
    <motion.div initial="hidden" animate="show" variants={stagger(0.08)}>
      {/* Profile panel: photo space, details, skills and mapped projects (compact, so it does not fill the page) */}
      <motion.section
        variants={fadeUp}
        className="-mt-8 ml-[calc(50%-50vw)] w-screen bg-[linear-gradient(120deg,var(--color-abyss)_0%,var(--color-tide)_70%,var(--color-ocean)_140%)] text-white lg:-mt-10"
        aria-labelledby="profile-title"
      >
        <div className="mx-auto max-w-6xl px-5 py-6 sm:px-8 sm:py-8">
          <div className="flex items-center gap-4 sm:gap-6">
            <div className="flex shrink-0 flex-col items-center gap-1.5">
              <Avatar
                initials={(session?.name ?? "S")
                  .split(" ")
                  .map((w) => w[0])
                  .join("")
                  .slice(0, 2)}
                hue={150}
                size="xl"
                className="size-20 text-2xl ring-4 ring-white/25 sm:size-28 sm:text-4xl"
              />
              <p className="hidden text-[0.7rem] text-white/60 sm:block">
                Profile photo space
              </p>
            </div>
            <div className="min-w-0">
              <p className="text-xs text-white/75 sm:text-sm">Good {part},</p>
              <div className="mt-0.5 flex flex-wrap items-center gap-2">
                <h1
                  id="profile-title"
                  className="text-[clamp(1.4rem,3vw,2.2rem)] leading-tight font-bold"
                >
                  {session?.name ?? config.title}
                </h1>
                <DemoBadge light />
              </div>
              {config.profile && (
                <p className="mt-0.5 text-sm text-white/80">
                  {config.profile.headline}
                </p>
              )}
              <p className="mt-2 hidden max-w-xl text-sm text-white/65 sm:block">
                {config.greeting}
              </p>
            </div>
          </div>

          {config.profile && (
            <div className="mt-5 grid gap-5 border-t border-white/10 pt-5 lg:grid-cols-2">
              <div>
                <h2 className="text-[0.68rem] font-semibold tracking-[0.16em] text-glow uppercase">
                  Skills
                </h2>
                <ul className="mt-2.5 flex flex-wrap gap-1.5">
                  {config.profile.skills.map((sk) => (
                    <li
                      key={sk}
                      className="rounded-full border border-white/20 bg-white/10 px-2.5 py-0.5 text-xs font-medium"
                    >
                      {sk}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h2 className="text-[0.68rem] font-semibold tracking-[0.16em] text-glow uppercase">
                  Mapped projects
                </h2>
                <ul className="mt-2.5 space-y-1.5">
                  {config.profile.projects.map((pr) => (
                    <li key={pr.to}>
                      <Link
                        to={pr.to}
                        className="group flex items-center gap-3 rounded-[8px] bg-white/10 px-3 py-2 transition-colors hover:bg-white/15"
                      >
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-semibold">
                            {pr.title}
                          </span>
                          <span className="block truncate text-xs text-white/65">
                            {pr.role}
                          </span>
                        </span>
                        <ArrowRight
                          className="size-4 shrink-0 text-white/50 transition-transform group-hover:translate-x-0.5"
                          aria-hidden
                        />
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>
      </motion.section>
      <div className="mx-auto max-w-6xl">
        {/* Smaller figure cards */}
        <Stagger
          className="mx-auto mt-6 grid max-w-4xl gap-3 px-2 sm:grid-cols-2 lg:grid-cols-4"
          gap={0.09}
          delay={0.25}
        >
          {config.tiles.map((t) => (
            <StaggerItem key={t.label} from="up">
              <div className="h-full rounded-card bg-navy p-4 transition-transform duration-300 hover:-translate-y-1 [html[data-theme=night]_&]:border [html[data-theme=night]_&]:border-line">
                <p className="text-xs text-white/75">{t.label}</p>
                <p className="mt-1 font-display text-3xl font-bold text-gold">
                  {t.value}
                </p>
                <p className="mt-0.5 text-xs text-white/55">{t.note}</p>
              </div>
            </StaggerItem>
          ))}
        </Stagger>

        <div className="mt-6">
          <Announcements />
        </div>

        {/* Progress: percentage rings */}
        {config.progress && (
          <section className="mt-14" aria-labelledby="progress-title">
            <Reveal
              from="scale"
              className="overflow-hidden rounded-card bg-abyss px-6 pt-8 pb-10 text-white sm:px-10 [html[data-theme=night]_&]:border [html[data-theme=night]_&]:border-line"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 id="progress-title" className="text-xl font-bold">
                    Your progress
                  </h2>
                  <p className="mt-1 text-sm text-white/65">
                    How far you are on each goal this month.
                  </p>
                </div>
                <DemoBadge light />
              </div>
              <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4">
                {config.progress.map((p, i) => (
                  <ProgressRing key={p.label} item={p} index={i} />
                ))}
              </div>
            </Reveal>
          </section>
        )}

        {/* Next actions as dark cards */}
        <section className="mt-14" aria-labelledby="focus-title">
          <Reveal className="flex flex-wrap items-center justify-center gap-3 text-center">
            <h2 id="focus-title" className="text-2xl font-bold">
              {config.focusQuestion}
            </h2>
            <DemoBadge />
          </Reveal>
          <Stagger className="mt-8 grid gap-4 lg:grid-cols-3" gap={0.12}>
            {config.nextActions.map((a, i) => (
              <StaggerItem
                key={a.title}
                from={i === 0 ? "left" : i === 2 ? "right" : "up"}
              >
                <article className="flex h-full flex-col rounded-card bg-abyss p-6 text-white transition-transform duration-300 hover:-translate-y-1 [html[data-theme=night]_&]:border [html[data-theme=night]_&]:border-line">
                  <p className="text-xs font-semibold text-glow">{a.meta}</p>
                  <h3 className="mt-2 flex-1 text-lg leading-snug font-semibold">
                    {a.title}
                  </h3>
                  <Link
                    to={a.to ?? "/student/tasks"}
                    className="mt-6 inline-flex w-fit items-center gap-2 rounded-[4px] bg-gold px-4 py-2 text-xs font-bold tracking-wide text-abyss uppercase transition hover:bg-gold/85"
                  >
                    Open <ArrowRight className="size-3.5" aria-hidden />
                  </Link>
                </article>
              </StaggerItem>
            ))}
          </Stagger>
        </section>

        {children}

        {/* AI assistant note */}
        <Reveal className="mt-14 rounded-card border border-dashed border-glow bg-frost/50 p-6 text-center">
          <h2 className="text-lg font-bold">Sustainability Intelligence AI</h2>
          <p className="mx-auto mt-2 max-w-2xl text-sm leading-relaxed text-muted">
            The privately hosted assistant will answer questions within your
            permissions, cite its sources and never take actions without your
            confirmation. It will be connected after the portal workflows are in
            place.
          </p>
        </Reveal>
      </div>
    </motion.div>
  );
}
