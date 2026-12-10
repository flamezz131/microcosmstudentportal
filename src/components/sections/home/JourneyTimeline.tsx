import { motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform } from "motion/react";
import { Check, Flag } from "lucide-react";
import { useRef, useState } from "react";
import { Reveal } from "@/components/animations/Reveal";
import { SectionHeading } from "@/components/common/SectionHeading";
import { ArrowNudge, ButtonLink } from "@/components/ui/button";
import { journey } from "@/data/journey";
import { cn } from "@/lib/utils";

const M = journey.length;
const DONE = journey.filter((s) => !s.next).length;
/** Where the coloured line ends: the centre of the last completed milestone, as a share of the line. */
const HEAD = (DONE - 0.5) / M;

/**
 * Our journey as a timeline. A line runs through the milestones; the coloured part fills in as you
 * scroll to show our progress, and the dashed part shows what is still ahead.
 * Horizontal on large screens, vertical on phones.
 */
export function JourneyTimeline() {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 80%", "end 60%"] });
  const p = useTransform(scrollYProgress, [0, 1], [0, 1]);
  const head = useTransform(p, (v) => `${v * 100}%`);
  const [reached, setReached] = useState(reduce ? DONE : 0);
  useMotionValueEvent(p, "change", (v) => {
    const at = v * HEAD + 0.001;
    setReached(journey.filter((s, i) => !s.next && (i + 0.5) / M <= at).length);
  });
  const fill = reduce ? 1 : p;

  return (
    <section id="journey" aria-labelledby="journey-title" className="overflow-hidden bg-frost py-24 lg:py-32">
      <div className="container-page">
        <SectionHeading
          eyebrow="Our journey"
          title={<span id="journey-title">How far we have come.</span>}
          lead="Each point marks a milestone. The coloured line shows our progress so far, and the dashed line shows what is still ahead."
          align="split"
          action={
            <ButtonLink to="/achievements" variant="secondary">
              All milestones <ArrowNudge />
            </ButtonLink>
          }
        />

        <div className="mt-14 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-muted">
          <span className="inline-flex items-center gap-2">
            <Flag className="size-4 text-ocean" aria-hidden /> Start
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="h-1 w-8 rounded-full bg-ocean" aria-hidden /> Our progress
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="h-0 w-8 border-t-2 border-dashed border-muted/60" aria-hidden /> Still ahead
          </span>
        </div>

        <div ref={ref} className="relative mt-10">
          {/* Line: vertical on phones */}
          <div className="absolute top-0 bottom-0 left-4 w-1 -translate-x-1/2 rounded-full bg-line lg:hidden" aria-hidden>
            <div className="absolute inset-x-0 top-0" style={{ height: `${HEAD * 100}%` }}>
              <motion.span className="absolute inset-0 origin-top rounded-full bg-ocean" style={{ scaleY: fill }} />
              {!reduce && <motion.span className="absolute left-1/2 size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white ring-4 ring-amber-400/70" style={{ top: head }} />}
            </div>
            <span className="absolute inset-x-0 bottom-0 border-l-2 border-dashed border-muted/50" style={{ top: `${HEAD * 100}%` }} />
          </div>
          {/* Line: horizontal on large screens */}
          <div className="absolute top-4 right-0 left-0 hidden h-1 -translate-y-1/2 rounded-full bg-line lg:block" aria-hidden>
            <div className="absolute inset-y-0 left-0" style={{ width: `${HEAD * 100}%` }}>
              <motion.span className="absolute inset-0 origin-left rounded-full bg-ocean" style={{ scaleX: fill }} />
              {!reduce && <motion.span className="absolute top-1/2 size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white ring-4 ring-amber-400/70" style={{ left: head }} />}
            </div>
            <span className="absolute inset-y-0 right-0 border-t-2 border-dashed border-muted/50" style={{ left: `${HEAD * 100}%` }} />
          </div>

          <ol className="relative grid gap-10 pl-12 lg:grid-cols-6 lg:gap-0 lg:pl-0">
            {journey.map((s, i) => {
              const lit = !s.next && i < reached;
              return (
                <li key={s.id} className="relative lg:flex lg:flex-col lg:items-center lg:px-3 lg:text-center">
                  {/* Dot on the line */}
                  <span
                    className={cn(
                      "absolute top-0 -left-12 z-10 grid size-8 place-items-center rounded-full border-2 transition-all duration-500 lg:static",
                      s.next ? "border-dashed border-muted bg-white text-muted" : lit ? "border-white text-white shadow-lift" : "border-line bg-white text-transparent",
                    )}
                    style={lit ? { background: `hsl(${s.hue} 70% 42%)`, boxShadow: `0 0 0 4px hsl(${s.hue} 70% 42% / 0.15)` } : undefined}
                    aria-hidden
                  >
                    <Check className="size-4" />
                  </span>
                  <Reveal delay={0.05 * i} className="lg:mt-6">
                    <span
                      className={cn("inline-block rounded-full px-3 py-1 text-[0.68rem] font-semibold tracking-[0.12em] uppercase", s.next && "border border-dashed border-muted/60 text-muted")}
                      style={s.next ? undefined : { background: `hsl(${s.hue} 70% 94%)`, color: `hsl(${s.hue} 60% 30%)` }}
                    >
                      {s.label}
                    </span>
                    <h3 className={cn("mt-3 text-lg leading-snug font-bold", s.next ? "text-ink/55" : "text-ink")}>{s.title}</h3>
                    <p className="mt-1.5 text-[0.85rem] leading-snug text-muted">{s.text}</p>
                  </Reveal>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
