import { motion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import { Stagger, StaggerItem } from "@/components/animations/Reveal";
import { SplitText } from "@/components/animations/SplitText";
import { SafeImage } from "@/components/common/SafeImage";
import { ArrowNudge, ButtonLink } from "@/components/ui/button";
import { images } from "@/data/images";

/** Closing call to action over a landscape photograph. */
export function FinalCTA() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["-10%", "10%"]);
  return (
    <section ref={ref} aria-labelledby="cta-title" className="grain relative overflow-hidden bg-abyss py-28 text-white lg:py-40">
      <motion.div style={{ y }} className="absolute inset-[-12%_0] -z-20">
        <SafeImage src={images.launchCrowd} alt="" className="size-full object-cover object-[center_60%]" />
      </motion.div>
      <div className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,color-mix(in_srgb,var(--color-abyss)_90%,transparent),color-mix(in_srgb,var(--color-navy)_75%,transparent)_50%,color-mix(in_srgb,var(--color-abyss)_95%,transparent))]" />
      <Stagger className="container-page text-center" gap={0.16}>
        <span className="sr-only">
          Begin your journey 
        </span>
        <StaggerItem>
          <h2 id="cta-title" className="mx-auto max-w-3xl text-[clamp(2.6rem,6vw,5rem)] leading-[1] font-bold">
            <SplitText text="Be Part of the Change." gap={0.1} />
          </h2>
        </StaggerItem>
        <StaggerItem>
          <p className="mx-auto mt-6 max-w-xl text-lg leading-relaxed text-white/75">
            Join a growing ecosystem of people working together to build meaningful and measurable sustainability impact.
          </p>
        </StaggerItem>
        <StaggerItem from="scale" className="mt-10 flex flex-wrap justify-center gap-3">
          <ButtonLink to="/get-involved" variant="light" size="lg">
            Get Involved <ArrowNudge />
          </ButtonLink>
          <ButtonLink to="/projects" variant="outline-light" size="lg">
            Explore Our Work
          </ButtonLink>
        </StaggerItem>
      </Stagger>
    </section>
  );
}
