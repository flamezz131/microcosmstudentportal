import { motion } from "motion/react";
import { Reveal, Stagger, StaggerItem } from "@/components/animations/Reveal";
import { SectionHeading } from "@/components/common/SectionHeading";
import { ArrowNudge, ButtonLink } from "@/components/ui/button";
import { audiences, journeySteps } from "@/data/involvement";
import { inView } from "@/lib/motion";

/** Participation journey (8 steps) and audience cards. */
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

        <Stagger className="mt-20 grid gap-6 md:grid-cols-3">
          {audiences.map(({ icon: Icon, title, text, cta, to }) => (
            <StaggerItem key={title}>
              <motion.article whileHover={{ y: -6 }} transition={{ type: "spring", stiffness: 300, damping: 24 }} className="spotlight group flex h-full flex-col rounded-card border border-line bg-cloud p-8 transition-colors duration-300 hover:border-glow hover:bg-white hover:shadow-lift">
                <span className="grid size-12 place-items-center rounded-[12px] bg-ocean text-white transition-transform duration-300 group-hover:-rotate-6">
                  <Icon className="size-6" aria-hidden />
                </span>
                <h3 className="mt-6 text-2xl font-bold">{title}</h3>
                <p className="mt-3 leading-relaxed text-muted">{text}</p>
                <Reveal className="mt-auto pt-8">
                  <ButtonLink to={to} variant="secondary" className="w-full justify-between">
                    {cta} <ArrowNudge />
                  </ButtonLink>
                </Reveal>
              </motion.article>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  );
}
