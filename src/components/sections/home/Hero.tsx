import { motion, useScroll, useTransform } from "motion/react";
import { ArrowDown, Globe2, Layers3 } from "lucide-react";
import { useRef } from "react";
import { SafeImage } from "@/components/common/SafeImage";
import { ArrowNudge, ButtonLink } from "@/components/ui/button";
import { images } from "@/data/images";
import { site } from "@/data/site";
import { easeOut } from "@/lib/motion";

const headline = ["Building", "a", "Sustainable", "Future", "Through", "Intelligent", "Action."];
const highlighted = new Set(["Intelligent", "Action."]);

/** First-screen hero: cinematic photo with parallax, staggered headline and floating reference photos. */
export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const bgY = useTransform(scrollYProgress, [0, 1], ["0%", "18%"]);
  const cardsY = useTransform(scrollYProgress, [0, 1], ["0%", "-22%"]);
  const fade = useTransform(scrollYProgress, [0, 0.7], [1, 0]);

  return (
    <section ref={ref} className="grain relative flex min-h-[100svh] flex-col overflow-hidden bg-abyss text-white" aria-labelledby="hero-title">
      {/* Background photograph with slow parallax and an initial zoom-out reveal */}
      <motion.div style={{ y: bgY }} className="absolute inset-0 -z-20">
        <motion.div initial={{ scale: 1.15, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 1.8, ease: easeOut }} className="size-full">
          <SafeImage src={images.hero} alt="" loading="eager" fetchPriority="high" className="size-full object-cover object-[65%_center]" />
        </motion.div>
      </motion.div>
      <div className="absolute inset-0 -z-10 bg-[linear-gradient(95deg,rgb(5_13_28/0.95)_0%,rgb(5_13_28/0.8)_42%,rgb(10_26_51/0.3)_75%,rgb(5_13_28/0.5)_100%)]" />
      {/* Slow-drifting aurora light, purely decorative */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute -top-40 -left-32 size-[34rem] animate-aurora rounded-full bg-aqua/25 blur-[120px]" />
        <div className="absolute top-1/3 right-[-10rem] size-[30rem] animate-aurora rounded-full bg-sky/25 blur-[120px] [animation-delay:-9s]" />
      </div>
      <div className="grid-lines pointer-events-none absolute inset-0 -z-10 opacity-40" aria-hidden />
      <div className="absolute inset-x-0 bottom-0 -z-10 h-48 bg-gradient-to-t from-abyss to-transparent" />

      <div className="container-page grid flex-1 items-center gap-12 pt-32 pb-16 lg:grid-cols-[1.15fr_0.85fr] lg:pt-28">
        <motion.div style={{ opacity: fade }}>
          <motion.span initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.2 }} className="eyebrow text-glow">
            <span className="h-px w-8 bg-glow" aria-hidden />
            {site.organization} · {site.institution}
          </motion.span>
          <h1 id="hero-title" className="mt-6 text-[clamp(2.7rem,6.6vw,5.6rem)] leading-[0.98] font-bold tracking-[-0.045em]">
            {headline.map((word, i) => (
              <span key={word} className="inline-block overflow-hidden pr-[0.22em] pb-[0.2em] -mb-[0.1em] align-bottom">
                <motion.span
                  className={highlighted.has(word) ? "text-gradient -mb-[0.14em] inline-block pr-[0.06em] pb-[0.14em] italic" : "inline-block"}
                  initial={{ y: "110%" }}
                  animate={{ y: 0 }}
                  transition={{ duration: 0.9, ease: easeOut, delay: 0.3 + i * 0.07 }}
                >
                  {word}
                </motion.span>
              </span>
            ))}
          </h1>
          <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.9, ease: easeOut }} className="mt-7 max-w-xl text-lg leading-relaxed text-white/75 sm:text-xl">
            Connecting people, innovation and technology to create measurable impact across campus sustainability, livestock and livelihood initiatives.
          </motion.p>
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 1.05, ease: easeOut }} className="mt-10 flex flex-wrap gap-3">
            <ButtonLink to="/projects" variant="light" size="lg">
              Explore Our Initiatives <ArrowNudge />
            </ButtonLink>
            <ButtonLink to="/amplified-tracks" variant="outline-light" size="lg">
              Discover Amplified Tracks
            </ButtonLink>
          </motion.div>
        </motion.div>

        {/* Floating organization photos and impact chips */}
        <motion.div style={{ y: cardsY }} className="relative hidden h-[38rem] lg:block" aria-hidden>
          <motion.figure
            initial={{ opacity: 0, y: 40, rotate: 0 }}
            animate={{ opacity: 1, y: 0, rotate: 2.5 }}
            transition={{ duration: 1.1, delay: 0.6, ease: easeOut }}
            className="absolute top-0 right-0 w-[76%] overflow-hidden rounded-card bg-white p-2 shadow-[0_30px_80px_-20px_rgb(0_0_0/0.6)]"
          >
            <SafeImage src={images.hackathon} alt="" loading="eager" className="aspect-[4/3] w-full rounded-[8px] object-cover" />
            <figcaption className="px-2 pt-2.5 pb-1 text-xs font-medium text-ink">Learning by building · Amplified Track</figcaption>
          </motion.figure>
          <motion.figure
            initial={{ opacity: 0, y: 40, rotate: 0 }}
            animate={{ opacity: 1, y: 0, rotate: -3 }}
            transition={{ duration: 1.1, delay: 0.85, ease: easeOut }}
            className="absolute bottom-0 left-0 w-[60%] overflow-hidden rounded-card bg-white p-2 shadow-[0_30px_80px_-20px_rgb(0_0_0/0.6)]"
          >
            <SafeImage src={images.solarClose} alt="" loading="eager" className="aspect-[16/10] w-full rounded-[8px] object-cover" />
            <figcaption className="px-2 pt-2.5 pb-1 text-xs font-medium text-ink">Data-driven campus sustainability</figcaption>
          </motion.figure>
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 1.25, ease: easeOut }}
            className="absolute top-[8%] left-0 flex items-center gap-3 rounded-full border border-white/20 bg-abyss/70 py-2 pr-5 pl-2 backdrop-blur-md"
          >
            <span className="grid size-9 place-items-center rounded-full bg-aqua text-white">
              <Layers3 className="size-4" />
            </span>
            <span className="text-sm leading-tight">
              <strong className="block font-display text-lg">13 projects</strong>
              <span className="text-white/65">sustainability & livelihood</span>
            </span>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 1.4, ease: easeOut }}
            className="absolute right-[-2%] bottom-[16%] flex max-w-[14rem] items-center gap-3 rounded-[12px] border border-white/20 bg-white/10 p-3 backdrop-blur-md"
          >
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-white text-ocean">
              <Globe2 className="size-4" />
            </span>
            <span className="text-xs leading-snug text-white/85">Elephant conservation research with Harvard&apos;s Lakshmi Mittal and Family South Asia Institute</span>
          </motion.div>
        </motion.div>
      </div>

      {/* Partner strip */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1, delay: 1.4 }} className="border-t border-white/10">
        <div className="container-page flex flex-col gap-4 py-6 md:flex-row md:items-center md:justify-between">
          <ul className="flex flex-wrap items-center gap-x-8 gap-y-2 text-sm text-white/60">
            <li className="font-semibold text-white/85">{site.organization}</li>
            <li>{site.institution}</li>
            {site.partners.map((p) => (
              <li key={p}>{p}</li>
            ))}
            <li>Lakshmi Mittal and Family South Asia Institute, Harvard University</li>
          </ul>
          <a href="#impact" className="inline-flex items-center gap-2 text-xs font-medium tracking-wider text-white/60 uppercase transition-colors hover:text-white">
            Scroll to explore <ArrowDown className="size-3.5" aria-hidden />
          </a>
        </div>
      </motion.div>
    </section>
  );
}
