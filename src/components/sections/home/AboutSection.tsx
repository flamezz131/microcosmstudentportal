import { ImageReveal } from "@/components/animations/ImageReveal";
import { Reveal } from "@/components/animations/Reveal";
import { GuidingStatement } from "@/components/sections/GuidingStatement";
import { ArrowNudge, ButtonLink } from "@/components/ui/button";
import { images } from "@/data/images";

const values = ["Integrity", "Curiosity", "Collaboration", "Accountability", "Inclusion", "Care for the environment"];

/** Editorial "About" preview: asymmetric photo collage + one combined statement of purpose. */
export function AboutSection() {
  return (
    <section aria-labelledby="about-title" className="overflow-hidden py-24 lg:py-32">
      <div className="container-page grid items-center gap-14 lg:grid-cols-[1fr_1.05fr] lg:gap-20">
        <div className="relative pb-16 lg:pb-24">
          <ImageReveal src={images.team} alt="The Microcosm student team in front of Dr. N. Mahalingam Vigyan Bhavan" className="aspect-[4/3.3] rounded-card shadow-lift" />
          <ImageReveal
            src={images.workshop}
            alt="Students in a hands-on workshop (reference photo)"
            direction="left"
            className="absolute right-[-4%] bottom-0 aspect-[16/10] w-[58%] rounded-card border-[6px] border-cloud shadow-lift"
          />
          <Reveal delay={0.4} className="absolute top-6 -left-3 rounded-[12px] bg-ocean px-5 py-4 text-white shadow-lift sm:-left-6">
            <p className="font-display text-3xl font-bold">13</p>
            <p className="text-xs text-white/75">projects and counting</p>
          </Reveal>
        </div>

        <div>
          <Reveal>
            <span className="eyebrow text-ocean">
              About the organization
            </span>
            <h2 id="about-title" className="mt-4 text-[clamp(2rem,4.2vw,3.4rem)] leading-[1.04] font-bold">
              Turning Purpose Into Measurable Progress.
            </h2>
            <p className="mt-6 text-[1.05rem] leading-relaxed text-muted">
              Sustainability Intelligence is an initiative of Microcosm at Kumaraguru Institutions. We bring students, mentors and technology together on
              projects that matter, from a centralized campus sustainability dashboard to computer vision for elephant conservation and dairy livestock care.
            </p>
          </Reveal>
          <p className="mt-10 text-xs font-semibold tracking-[0.16em] text-ocean uppercase">What guides our work</p>
          <GuidingStatement size="md" className="mt-4" />
          <Reveal delay={0.2} className="mt-10">
            <p className="text-xs font-semibold tracking-[0.16em] text-muted uppercase">Core values</p>
            <ul className="mt-3 flex flex-wrap gap-2">
              {values.map((v) => (
                <li key={v} className="rounded-full border border-line bg-white px-3.5 py-1.5 text-sm text-ink">
                  {v}
                </li>
              ))}
            </ul>
            <ButtonLink to="/about" className="mt-10">
              Explore About Us <ArrowNudge />
            </ButtonLink>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
