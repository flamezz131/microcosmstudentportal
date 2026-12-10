import { motion } from "motion/react";
import { Stagger, StaggerItem } from "@/components/animations/Reveal";
import { SectionHeading } from "@/components/common/SectionHeading";
import { journeySteps } from "@/data/involvement";
import { inView } from "@/lib/motion";

/** Participation journey (8 steps). The audience groups now sit in JoinTheJourney. */
export function GetInvolvedSection() {
  return (
    <section aria-labelledby="involved-title" className="bg-white py-24 lg:py-32">
      <div className="container-page">
        <SectionHeading eyebrow="How to get involved" title={<span id="involved-title">From first curiosity to measurable impact.</span>} align="center" lead="Eight steps that take you from discovering the organization to creating impact you can show." />

        <div className="relative mt-16">
          <motion.div
            className="absolute top-5 right-[6%] left-[6%] hidden h-px origin-left bg-gradient-to-r from-ocean via-aqua to-glow lg:block"
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={inView}
            transition={{ duration: 1.6, ease: [0.16, 1, 0.3, 1] }}
            aria-hidden
          />
          <Stagger className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-4 lg:grid-cols-8" gap={0.09}>
            {journeySteps.map((step, i) => (
              <StaggerItem key={step} className="relative text-center">
                <span className="relative mx-auto grid size-10 place-items-center rounded-full border border-glow bg-white font-display text-sm font-bold text-ocean shadow-soft">{i + 1}</span>
                <p className="mx-auto mt-3 max-w-[9rem] text-sm leading-snug font-medium">{step}</p>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </div>
    </section>
  );
}
