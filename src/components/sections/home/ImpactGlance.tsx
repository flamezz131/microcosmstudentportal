import { motion } from "motion/react";
import { Globe2, GraduationCap, Layers3, Users } from "lucide-react";
import { CountUp } from "@/components/animations/CountUp";
import { Reveal } from "@/components/animations/Reveal";
import { useAsync } from "@/hooks/useAsync";
import { easeOut } from "@/lib/motion";
import { contentService } from "@/services/content";
import type { Metric } from "@/types";


const icons = { partner: Globe2, students: GraduationCap, mentors: Users, initiatives: Layers3 } as const;

function StatTile({ m, i }: { m: Metric; i: number }) {
  const Icon = icons[m.key as keyof typeof icons] ?? Layers3;
  return (
    <motion.li
      initial={{ opacity: 0, y: 32, scale: 0.94 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, margin: "0px 0px -10% 0px" }}
      transition={{ duration: 0.7, ease: easeOut, delay: 0.1 + i * 0.1 }}
      whileHover={{ y: -6 }}
      className="group relative flex flex-col overflow-hidden rounded-[1.75rem] border border-line bg-white p-6 shadow-sm transition-colors duration-500 hover:border-ocean/40"
    >
      {/* soft light that grows from the corner on hover */}
      <span className="pointer-events-none absolute -top-20 -right-20 size-56 rounded-full bg-ocean/10 opacity-0 blur-3xl transition-opacity duration-500 group-hover:opacity-100" aria-hidden />
      <div className="flex items-start justify-between">
        <motion.span
          initial={{ scale: 0, rotate: -90 }}
          whileInView={{ scale: 1, rotate: 0 }}
          viewport={{ once: true }}
          transition={{ type: "spring", stiffness: 160, damping: 12, delay: 0.35 + i * 0.1 }}
          className="grid size-11 place-items-center rounded-2xl bg-frost text-ocean ring-1 ring-line"
        >
          <Icon className="size-5" aria-hidden />
        </motion.span>
        {m.isDemo && (
          <span className="rounded-full border border-line px-2 py-0.5 text-[0.6rem] font-semibold tracking-wider text-muted uppercase" title="Illustrative value: replace with a verified figure">
            Illustrative
          </span>
        )}
      </div>
      <p className="mt-6 font-display text-ocean text-[clamp(2.8rem,4.6vw,3.8rem)] leading-none font-bold tracking-[-0.04em] tabular-nums">
        <CountUp value={m.value} suffix={m.suffix} />
      </p>
      <p className="mt-3 text-base font-semibold">{m.label}</p>
      <p className="mt-1 text-[0.82rem] leading-snug text-muted">{m.description}</p>
    </motion.li>
  );
}

/**
 * Impact band: one large lead figure on the left, the other figures on the right
 * with a line that draws itself under each one as it scrolls into view.
 */
export function ImpactGlance() {
  const { status, data } = useAsync(contentService.listMetrics, []);
  const [lead, ...rest] = data ?? [];
  return (
    <section id="impact" aria-labelledby="impact-title" className="relative overflow-hidden bg-[#dbe8dc] pt-14 pb-24 text-ink lg:pb-28 [html[data-theme=night]_&]:bg-[#17261e]">
      {/* fine grid + soft light, so the band feels like a live instrument panel */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.06] [background-image:linear-gradient(to_right,var(--color-ink)_1px,transparent_1px),linear-gradient(to_bottom,var(--color-ink)_1px,transparent_1px)] [background-size:56px_56px] [mask-image:radial-gradient(70%_80%_at_30%_40%,black,transparent)]"
        aria-hidden
      />
      <motion.div
        className="pointer-events-none absolute -top-24 -left-24 size-[28rem] rounded-full bg-ocean/10 blur-3xl"
        animate={{ x: [0, 60, 0], y: [0, 40, 0] }}
        transition={{ duration: 16, ease: "easeInOut", repeat: Infinity }}
        aria-hidden
      />

      <div className="container-page relative">
        <h2 id="impact-title" className="sr-only">
          Impact at a glance
        </h2>

        {status === "success" && lead ? (
          <div className="grid items-center gap-14 lg:grid-cols-[1fr_1.15fr] lg:gap-20">
            <Reveal from="left">
              <p className="font-display text-ocean text-[clamp(7rem,18vw,14rem)] leading-[0.85] font-bold tracking-[-0.04em] tabular-nums">
                <CountUp value={lead.value} suffix={lead.suffix} duration={2.2} />
              </p>
              <p className="mt-6 text-2xl font-semibold">{lead.label}</p>
              <p className="mt-2 max-w-sm text-base leading-relaxed text-muted">{lead.description}</p>
            </Reveal>

            <ul className="grid gap-5 sm:grid-cols-2">
              {rest.map((m, i) => (
                <StatTile key={m.key} m={m} i={i} />
              ))}
            </ul>
          </div>
        ) : (
          <div className="h-64 animate-pulse rounded-card bg-white/50" role="status" aria-label="Loading figures" />
        )}
      </div>
    </section>
  );
}
