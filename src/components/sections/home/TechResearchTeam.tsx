import { AnimatePresence, motion } from "motion/react";
import { useRef, useState, type KeyboardEvent } from "react";
import { Reveal } from "@/components/animations/Reveal";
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
        <Reveal className="text-center">
          <h2 id="tech-title" className="text-[clamp(2rem,4vw,3rem)] leading-tight font-bold tracking-[-0.01em] text-ink">
            Tech and Research Team
          </h2>
        </Reveal>

        <div role="tablist" aria-label="Tech and Research Team" onKeyDown={onKey} className="mt-10 flex justify-center gap-2 sm:gap-8">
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
        </div>
        <div className="h-px bg-line" aria-hidden />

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
            <div className="group overflow-hidden">
              <SafeImage src={tab.image} alt={tab.alt} className="h-64 w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03] sm:h-80 lg:h-full lg:min-h-[22rem]" />
            </div>
            <div className="flex flex-col justify-center bg-frost p-8 lg:p-12">
              {tab.draft && (
                <span className="mb-4 flex">
                  <DemoBadge />
                </span>
              )}
              <h3 className="text-2xl leading-snug font-semibold text-ink lg:text-3xl">{tab.title}</h3>
              <p className="mt-4 leading-relaxed text-muted">{tab.text}</p>
              <div className="mt-7">
                <ButtonLink to={tab.cta.to}>
                  {tab.cta.label} <ArrowNudge />
                </ButtonLink>
              </div>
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
