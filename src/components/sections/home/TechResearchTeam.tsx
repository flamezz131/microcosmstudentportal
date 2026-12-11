import { AnimatePresence, motion } from "motion/react";
import { useRef, useState, type KeyboardEvent } from "react";
import { Parallax } from "@/components/animations/Parallax";
import { Reveal } from "@/components/animations/Reveal";
import { SplitText } from "@/components/animations/SplitText";
import { easeOut } from "@/lib/motion";
import { SafeImage } from "@/components/common/SafeImage";
import { PillarCarousel } from "@/components/sections/home/PillarCarousel";
import { DemoBadge } from "@/components/ui/badge";
import { ArrowNudge, ButtonLink } from "@/components/ui/button";
import { images } from "@/data/images";
import { cn } from "@/lib/utils";

const tabs = [
  {
    id: "amplified",
    label: "Amplified",
    image: images.team,
    alt: "The Kumaraguru Microcosm team outside Dr. N. Mahalingam Vigyan Bhavan",
    title: "Amplifying Potential. Inspiring Innovation.",
    text: "Amplified Tracks is how students grow at Microcosm: pick a domain, learn from domain experts and turn skills into real-world solutions, with mentors, milestones and real responsibility.",
    cta: { to: "/amplified-tracks", label: "Explore Amplified Tracks" },
    draft: false,
  },
  {
    id: "non-amplified",
    label: "Non-Amplified",
    image: images.launch,
    alt: "The Microcosm team on stage at the dashboard launch",
    title: "Projects and Research.",
    text: "Project work and research carried out by the Tech and Research Team outside the Amplified Tracks programme, in the same teams and with the same mentors.",
    cta: { to: "/projects", label: "View our projects" },
    draft: true,
  },
] as const;

/**
 * "Tech and Research Team": two tabs, Amplified and Non-Amplified, in the style of the ProClime
 * "What We Do" block (centred heading, text tabs, photograph beside a tinted panel).
 */
export function TechResearchTeam() {
  const [active, setActive] = useState<(typeof tabs)[number]["id"]>("amplified");
  const refs = useRef<Record<string, HTMLButtonElement | null>>({});
  const tab = tabs.find((t) => t.id === active) ?? tabs[0];

  const onKey = (e: KeyboardEvent) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const next = tabs[(tabs.findIndex((t) => t.id === active) + (e.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length];
    if (!next) return;
    setActive(next.id);
    refs.current[next.id]?.focus();
  };

  return (
    <section id="tech-research" aria-labelledby="tech-title" className="bg-cloud py-20 lg:py-28">
      <div className="container-page">
        <div className="text-center">
          <h2 id="tech-title" className="text-[clamp(2rem,4vw,3rem)] leading-tight font-bold tracking-[-0.01em] text-ink">
            <SplitText text="Tech and Research Team" />
          </h2>
        </div>

        <motion.div role="tablist" aria-label="Tech and Research Team" onKeyDown={onKey} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.7, ease: easeOut, delay: 0.15 }} className="mt-10 flex justify-center gap-2 sm:gap-8">
          {tabs.map((t) => (
            <button
              key={t.id}
              ref={(el) => {
                refs.current[t.id] = el;
              }}
              role="tab"
              id={`tab-${t.id}`}
              aria-selected={active === t.id}
              aria-controls={`panel-${t.id}`}
              tabIndex={active === t.id ? 0 : -1}
              onClick={() => setActive(t.id)}
              className={cn("border-b-2 px-3 pb-3 text-sm font-medium transition-colors sm:text-base", active === t.id ? "border-ocean text-ink" : "border-transparent text-muted hover:text-ink")}
            >
              {t.label}
            </button>
          ))}
        </motion.div>
        <motion.div className="h-px origin-center bg-line" initial={{ scaleX: 0 }} whileInView={{ scaleX: 1 }} viewport={{ once: true }} transition={{ duration: 1, ease: easeOut, delay: 0.3 }} aria-hidden />

        <AnimatePresence mode="wait">
          <motion.div
            key={tab.id}
            role="tabpanel"
            id={`panel-${tab.id}`}
            aria-labelledby={`tab-${tab.id}`}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0, transition: { duration: 0.35 } }}
            exit={{ opacity: 0, transition: { duration: 0.15 } }}
            className="mt-10 grid overflow-hidden rounded-lg lg:grid-cols-[1.15fr_1fr]"
          >
            <motion.div className="group overflow-hidden" initial={{ clipPath: "inset(0% 100% 0% 0%)" }} animate={{ clipPath: "inset(0% 0% 0% 0%)" }} transition={{ duration: 1, ease: [0.77, 0, 0.175, 1] }}>
              <Parallax shift={6} className="h-64 sm:h-80 lg:h-full lg:min-h-[22rem]">
                <SafeImage src={tab.image} alt={tab.alt} className="size-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]" />
              </Parallax>
            </motion.div>
            <div className="flex flex-col justify-center bg-frost p-8 lg:p-12">
              {tab.draft && (
                <span className="mb-4 flex">
                  <DemoBadge />
                </span>
              )}
              <motion.h3 initial={{ opacity: 0, x: 32 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.7, ease: easeOut, delay: 0.15 }} className="text-2xl leading-snug font-semibold text-ink lg:text-3xl">
                {tab.title}
              </motion.h3>
              <motion.p initial={{ opacity: 0, x: 32 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.7, ease: easeOut, delay: 0.3 }} className="mt-4 leading-relaxed text-muted">
                {tab.text}
              </motion.p>
              <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: easeOut, delay: 0.45 }} className="mt-7">
                <ButtonLink to={tab.cta.to}>
                  {tab.cta.label} <ArrowNudge />
                </ButtonLink>
              </motion.div>
            </div>
          </motion.div>
        </AnimatePresence>

        {tab.id === "amplified" && (
          <Reveal className="mt-14">
            <PillarCarousel />
          </Reveal>
        )}
      </div>
    </section>
  );
}
