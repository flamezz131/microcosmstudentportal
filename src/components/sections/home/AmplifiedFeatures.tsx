import { motion, useReducedMotion, useScroll, useSpring } from "motion/react";
import { useRef } from "react";
import { trackPillars } from "@/data/amplified";

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Amplified Track features as a numbered bulletin. On the left, the heading and a short intro (it stays in
 * place on large screens while the list scrolls by). On the right, the features in order: each number
 * sits in a circle on a thin rail; as a feature scrolls into view its circle fills with clay and the
 * entry slides in, and the rail fills as the reader moves down the list.
 */
export function AmplifiedFeatures() {
  const listRef = useRef<HTMLOListElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: listRef, offset: ["start 75%", "end 55%"] });
  const fill = useSpring(scrollYProgress, { stiffness: 140, damping: 30, restDelta: 0.001 });

  return (
    <div className="container-page grid gap-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-20">
      <div className="lg:sticky lg:top-28 lg:self-start">
        <p className="text-xs font-semibold tracking-[0.16em] text-clay uppercase">Amplified Track</p>
        <h3 className="mt-3 text-[clamp(1.75rem,3vw,2.4rem)] leading-tight font-bold text-ink">What the track offers</h3>
        <p className="mt-4 max-w-sm leading-relaxed text-muted">
          How students grow at Microcosm, step by step: from a mentored start on real projects to leading teams and building a portfolio of verified work.
        </p>
        <p className="mt-6 font-display text-sm font-bold text-ink lining-nums">
          {pad(trackPillars.length)} <span className="font-sans font-medium text-muted">features</span>
        </p>
      </div>

      <div className="relative">
        {/* The rail, and its clay fill that follows the scroll */}
        <span className="absolute top-2 bottom-2 left-[1.125rem] w-px bg-line" aria-hidden />
        <motion.span className="absolute top-2 bottom-2 left-[1.125rem] w-px origin-top bg-clay" style={reduce ? undefined : { scaleY: fill }} aria-hidden />

        <ol ref={listRef} className="relative">
          {trackPillars.map(({ icon: Icon, title, text }, i) => (
            <motion.li
              key={title}
              className="group grid grid-cols-[2.25rem_minmax(0,1fr)] gap-5 sm:gap-7"
              initial="hidden"
              whileInView="shown"
              viewport={{ once: true, margin: "0px 0px -18% 0px" }}
            >
              {/* Number on the rail: the circle fills with clay as the entry arrives */}
              <span className="relative grid size-9 place-items-center rounded-full border border-clay/45 bg-cloud font-display text-xs font-bold text-clay lining-nums">
                {pad(i + 1)}
                <motion.span
                  className="absolute inset-0 grid place-items-center rounded-full bg-clay text-white"
                  variants={{ hidden: { clipPath: "circle(0% at 50% 50%)" }, shown: { clipPath: "circle(50% at 50% 50%)", transition: { duration: 0.5, delay: 0.15, ease: [0.16, 1, 0.3, 1] } } }}
                  aria-hidden
                >
                  {pad(i + 1)}
                </motion.span>
              </span>

              <motion.div
                className="mb-7 border-b border-line pb-7 group-last:mb-0 group-last:border-b-0 group-last:pb-0"
                variants={{ hidden: { opacity: 0, x: 28 }, shown: { opacity: 1, x: 0, transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] } } }}
              >
                <div className="flex items-start justify-between gap-4 pt-1.5">
                  <h4 className="text-lg leading-snug font-semibold text-ink">{title}</h4>
                  <Icon className="mt-0.5 size-5 shrink-0 text-muted/50 transition-colors group-hover:text-clay" aria-hidden />
                </div>
                <p className="mt-1.5 max-w-xl leading-relaxed text-muted">{text}</p>
              </motion.div>
            </motion.li>
          ))}
        </ol>
      </div>
    </div>
  );
}
