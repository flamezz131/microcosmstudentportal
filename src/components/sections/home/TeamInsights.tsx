import { AnimatePresence, motion } from "motion/react";
import { ArrowRight } from "lucide-react";
import { useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { Link } from "react-router-dom";
import { CountUp } from "@/components/animations/CountUp";
import { Avatar } from "@/components/common/Avatar";
import { projectPopupPath } from "@/data/projects";
import { teamInsights, type InsightTab, type Person, type ProjectDot } from "@/data/teamInsights";
import { cn } from "@/lib/utils";
import type { ProjectStatus } from "@/types";

/** A figure that counts up when shown ("12" or "12+"); anything else is shown as it is. */
function Figure({ value }: { value: string }) {
  const m = /^(\d+)(\+?)$/.exec(value);
  return m ? <CountUp value={Number(m[1])} suffix={m[2]} duration={1.3} /> : <>{value}</>;
}

type Tone = "done" | "proto" | "active" | "planned";
const toneOf = (s: ProjectStatus): Tone => (s === "Launched" || s === "Developed" ? "done" : s === "Prototype Developed" ? "proto" : s === "Planned" ? "planned" : "active");
const toneLabel: Record<Tone, string> = { done: "Completed", proto: "Prototype", active: "In progress", planned: "Planned" };
const toneTile: Record<Tone, string> = {
  done: "bg-ocean",
  proto: "bg-clay",
  active: "bg-gold",
  planned: "border-2 border-dashed border-muted/45",
};

/** Every project as a square, coloured by status. Hover shows its name; click opens its details. */
function ProjectMap({ dots }: { dots: ProjectDot[] }) {
  const tones = (["done", "proto", "active", "planned"] as Tone[]).filter((t) => dots.some((d) => toneOf(d.status) === t));
  return (
    // Right padding keeps the squares and legend clear of the outlined mark in the corner.
    <div className="sm:pr-28">
      <ul className="flex flex-wrap gap-2.5" aria-label="Projects, by status">
        {dots.map((d, i) => {
          const tone = toneOf(d.status);
          return (
            <motion.li key={d.slug} initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.1 + i * 0.035, type: "spring", stiffness: 320, damping: 22 }}>
              <Link
                to={projectPopupPath(d.slug)}
                aria-label={`${d.title}: ${d.status}`}
                className={cn("group relative grid size-11 place-items-center rounded-lg transition-transform duration-200 hover:-translate-y-1 focus-visible:-translate-y-1 sm:size-12", toneTile[tone])}
              >
                {d.phaseTwo && <span className="font-display text-[0.7rem] font-bold text-abyss/75">II</span>}
                {/* Name on hover or focus */}
                <span className="pointer-events-none absolute bottom-full left-1/2 z-20 mb-2 w-max max-w-[16rem] -translate-x-1/2 rounded-md bg-ink px-2.5 py-1.5 text-center text-xs leading-snug font-medium text-cloud opacity-0 shadow-lg transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100">
                  {d.title}
                </span>
              </Link>
            </motion.li>
          );
        })}
      </ul>
      <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-xs text-muted">
        {tones.map((t) => (
          <li key={t} className="inline-flex items-center gap-2">
            <span className={cn("size-3 rounded-[4px]", toneTile[t], t === "planned" && "border-[1.5px]")} aria-hidden />
            {toneLabel[t]}
          </li>
        ))}
        {dots.some((d) => d.phaseTwo) && (
          <li className="inline-flex items-center gap-2">
            <span className="font-display text-[0.7rem] font-bold text-ink">II</span>
            Second phase of a 1.0 project
          </li>
        )}
      </ul>
    </div>
  );
}

/** Overlapping photos of the students (photos first), then a "+N" for the rest, and department chips. */
function PeopleStrip({ people, departments }: { people: Person[]; departments: string[] }) {
  // Twelve photos on wide screens, nine on laptops, eight on phones (each size with its own "+N").
  const SHOW = 12;
  const SHOW_MID = 9;
  const SHOW_PHONE = 8;
  const ordered = [...people].sort((a, b) => Number(Boolean(b.photo)) - Number(Boolean(a.photo)));
  const shown = ordered.slice(0, SHOW);
  const rest = people.length - shown.length;
  const restPhone = people.length - Math.min(SHOW_PHONE, shown.length);
  const restMid = people.length - Math.min(SHOW_MID, shown.length);
  const plus = "relative -ml-3 grid size-10 shrink-0 place-items-center rounded-full bg-earth text-xs font-bold text-white ring-[3px] ring-white sm:size-12 sm:text-sm [html[data-theme=night]_&]:ring-[#1c2823]";
  return (
    <div>
      <ul className="flex items-center" aria-label={`${people.length} Amplified Track students`}>
        {shown.map((p, i) => (
          <motion.li key={p.name} className={cn("relative -ml-3 shrink-0 first:ml-0", i >= SHOW_PHONE && "max-sm:hidden", i >= SHOW_MID && "max-xl:hidden")} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.08 + i * 0.04, duration: 0.4 }}>
            <Avatar initials={p.initials} hue={p.hue} src={p.photo} size="md" className="size-10 text-xs ring-[3px] ring-white sm:size-12 sm:text-sm [html[data-theme=night]_&]:ring-[#1c2823]" />
            <span className="sr-only">{p.name}</span>
          </motion.li>
        ))}
        {restPhone > 0 && <li className={cn(plus, "sm:hidden")}>+{restPhone}</li>}
        {restMid > 0 && <li className={cn(plus, "max-sm:hidden xl:hidden")}>+{restMid}</li>}
        {rest > 0 && <li className={cn(plus, "max-xl:hidden")}>+{rest}</li>}
      </ul>
      <p className="mt-6 text-xs font-semibold tracking-[0.14em] text-muted uppercase">From {departments.length} departments</p>
      {/* Right padding keeps the chips clear of the outlined mark in the corner. */}
      <ul className="mt-3 flex flex-wrap gap-2 sm:pr-28">
        {departments.map((d) => (
          <li key={d} className="rounded-full border border-line bg-sand px-3 py-1 text-xs font-semibold text-ink">
            {d}
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Figures between hairlines; underneath, the text on the left and a visual card on the right. */
function Overview({ tab }: { tab: InsightTab }) {
  return (
    <div>
      <dl className="grid grid-cols-2 border-b border-line sm:grid-cols-[repeat(var(--cols),minmax(0,1fr))]" style={{ "--cols": tab.figures.length } as CSSProperties}>
        {tab.figures.map((f, i) => (
          <div key={f.label} className={cn("flex flex-col-reverse items-center px-3 py-7 text-center sm:py-9", i > 0 && "sm:border-l sm:border-line")}>
            <dt className="mt-2 text-sm leading-snug text-muted">{f.label}</dt>
            <dd className={cn("font-display text-[clamp(2.25rem,4vw,3.25rem)] leading-none font-bold tracking-[-0.02em] tabular-nums lining-nums", i === 0 ? "text-clay" : "text-ink")}>
              <Figure value={f.value} />
            </dd>
          </div>
        ))}
      </dl>

      <div className="mt-10 grid grid-cols-[minmax(0,1fr)] items-start gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:gap-16">
        <div className="lg:pt-2">
          <p className="text-[1.05rem] leading-relaxed text-muted">{tab.intro}</p>
          {tab.note && (
            <p className="mt-4 border-l-2 border-clay pl-4 text-[1.05rem] leading-relaxed text-ink">
              <span className="font-semibold">{tab.note.lead}</span> {tab.note.text}
            </p>
          )}
          <Link to={tab.cta.to} className="group mt-7 inline-flex items-center gap-2 border-b border-ink/30 pb-1 text-sm font-semibold text-ink transition-colors hover:border-clay hover:text-clay">
            {tab.cta.label}
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
          </Link>
        </div>

        <div className="relative rounded-2xl border border-line bg-white p-6 sm:p-8">
          {/* Large outlined edition mark, clipped to the card */}
          <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl" aria-hidden>
            <span className="absolute -right-3 -bottom-12 hidden font-display text-[11rem] leading-none font-black tracking-[-0.04em] text-transparent select-none [-webkit-text-stroke:1.5px_var(--color-line)] sm:block">
              {tab.watermark}
            </span>
          </div>
          <div className="relative">
            <p className="mb-5 text-xs font-semibold tracking-[0.14em] text-clay uppercase">{tab.projectMap ? "Project map" : "The team"}</p>
            {tab.projectMap && <ProjectMap dots={tab.projectMap} />}
            {tab.people && <PeopleStrip people={tab.people} departments={tab.departments ?? []} />}
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Overview under the "Tech and Research Team" title: Amplified 1.0, Amplified 2.0 and Members.
 * Text tabs with a fine underline (click, or arrow keys when a tab has focus) switch the panel.
 */
export function TeamInsights() {
  const [active, setActive] = useState<InsightTab["id"]>("amplified-1");
  const refs = useRef<Record<string, HTMLButtonElement | null>>({});
  const tab = teamInsights.find((t) => t.id === active) ?? teamInsights[0]!;

  const onKey = (e: KeyboardEvent) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const i = teamInsights.findIndex((t) => t.id === active);
    const next = teamInsights[(i + (e.key === "ArrowRight" ? 1 : teamInsights.length - 1)) % teamInsights.length]!;
    setActive(next.id);
    refs.current[next.id]?.focus();
  };

  return (
    <div>
      <div role="tablist" aria-label="Tech and Research Team overview" onKeyDown={onKey} className="flex justify-center gap-7 border-b border-line sm:gap-12">
        {teamInsights.map((t) => (
          <button
            key={t.id}
            ref={(el) => {
              refs.current[t.id] = el;
            }}
            type="button"
            role="tab"
            id={`insight-tab-${t.id}`}
            aria-selected={active === t.id}
            aria-controls={`insight-panel-${t.id}`}
            tabIndex={active === t.id ? 0 : -1}
            onClick={() => setActive(t.id)}
            className={cn("relative -mb-px pb-3.5 text-[0.95rem] font-semibold transition-colors sm:text-base", active === t.id ? "text-ink" : "text-muted hover:text-ink")}
          >
            {t.label}
            {active === t.id && <motion.span layoutId="insight-tab-rule" className="absolute inset-x-0 bottom-0 h-0.5 bg-clay" transition={{ type: "spring", stiffness: 420, damping: 36 }} />}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={tab.id}
          role="tabpanel"
          id={`insight-panel-${tab.id}`}
          aria-labelledby={`insight-tab-${tab.id}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1, transition: { duration: 0.3 } }}
          exit={{ opacity: 0, transition: { duration: 0.12 } }}
        >
          <Overview tab={tab} />
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
