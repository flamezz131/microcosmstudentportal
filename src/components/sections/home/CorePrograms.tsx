import { Check } from "lucide-react";
import { ImageReveal } from "@/components/animations/ImageReveal";
import { Reveal } from "@/components/animations/Reveal";
import { SectionHeading } from "@/components/common/SectionHeading";
import { ArrowNudge, ButtonLink } from "@/components/ui/button";
import { images } from "@/data/images";
import { cn } from "@/lib/utils";

const corePrograms = [
  {
    number: "01",
    title: "Campus Sustainability",
    to: "/programs/campus-sustainability",
    image: images.solarFarm,
    imageAlt: "Aerial view of a solar farm (reference photo)",
    description:
      "Making the campus a measurable example of sustainability. Our centralized Sustainability Dashboard brings campus data into one place so that progress is visible, shared and acted on.",
    objectives: ["Centralize campus sustainability data", "Make performance visible to everyone", "Guide decisions with evidence"],
    activities: ["Sustainability Dashboard", "Resource baselines", "Campus living-lab research"],
  },
  {
    number: "02",
    title: "Livestock and Livelihood",
    to: "/programs/livestock",
    image: images.cattle,
    imageAlt: "Cattle grazing in a green field",
    description:
      "Technology that serves people and animals. From Dairy CV for dairy livestock care to elephant conservation and conflict mitigation, we build tools that protect livelihoods in the field.",
    objectives: ["Support farmers and caretakers", "Reduce human–wildlife conflict", "Link technology to livelihoods"],
    activities: ["Dairy CV", "Elephant conservation CV", "Community livelihood projects"],
  },
  {
    number: "03",
    title: "Student Innovation and Research",
    to: "/programs/research-innovation",
    image: images.lab,
    imageAlt: "Engineer working in a technology lab (reference photo)",
    description:
      "Mentored pathways from idea to applied research. Students work in AI, computer vision, IoT, data science and full-stack development, with international research collaborators such as Harvard's Lakshmi Mittal and Family South Asia Institute.",
    objectives: ["Build real-world technical skills", "Publish and present research", "Grow student leaders"],
    activities: ["Computer vision research", "AI & data projects", "Hackathons and conferences"],
  },
];

/** Three large alternating feature rows for the organization's core programs. */
export function CorePrograms() {
  return (
    <section aria-labelledby="programs-title" className="bg-white py-24 lg:py-32">
      <div className="container-page">
        <SectionHeading
          eyebrow="Our core programs"
          title={<span id="programs-title">Three programs. One commitment to measurable impact.</span>}
          lead="Every program connects learning with responsibility: students take on real work, mentors guide it, and progress is documented."
          align="split"
        />
        <div className="mt-20 space-y-24 lg:space-y-32">
          {corePrograms.map((p, i) => (
            <article key={p.title} className="grid items-center gap-10 lg:grid-cols-2 lg:gap-20">
              <ImageReveal src={p.image} alt={p.imageAlt} direction={i % 2 ? "left" : "up"} className={cn("aspect-[5/4] rounded-card shadow-lift", i % 2 === 1 && "lg:order-2")} />
              <Reveal>
                <span className="font-display text-sm font-bold text-aqua">{p.number}</span>
                <h3 className="mt-2 text-[clamp(1.8rem,3vw,2.6rem)] leading-tight font-bold">{p.title}</h3>
                <p className="mt-5 text-[1.05rem] leading-relaxed text-muted">{p.description}</p>
                <div className="mt-8 grid gap-8 sm:grid-cols-2">
                  <div>
                    <h4 className="text-xs font-semibold tracking-[0.14em] text-ink uppercase">Objectives</h4>
                    <ul className="mt-3 space-y-2">
                      {p.objectives.map((o) => (
                        <li key={o} className="flex gap-2.5 text-[0.95rem] text-muted">
                          <Check className="mt-0.5 size-4 shrink-0 text-aqua" aria-hidden />
                          {o}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h4 className="text-xs font-semibold tracking-[0.14em] text-ink uppercase">Key activities</h4>
                    <ul className="mt-3 space-y-2">
                      {p.activities.map((a) => (
                        <li key={a} className="flex gap-2.5 text-[0.95rem] text-muted">
                          <span className="mt-2 size-1.5 shrink-0 rounded-full bg-glow" aria-hidden />
                          {a}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
                <ButtonLink to={p.to} variant="secondary" className="mt-9">
                  Explore {p.title} <ArrowNudge />
                </ButtonLink>
              </Reveal>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
