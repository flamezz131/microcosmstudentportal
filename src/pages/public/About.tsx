import { Compass, Eye, HeartHandshake, Lightbulb, ShieldCheck, Sprout, Target, Users } from "lucide-react";
import { ImageReveal } from "@/components/animations/ImageReveal";
import { Reveal, Stagger, StaggerItem } from "@/components/animations/Reveal";
import { PageHeader } from "@/components/common/PageHeader";
import { SectionHeading } from "@/components/common/SectionHeading";
import { ArrowNudge, ButtonLink } from "@/components/ui/button";
import { images } from "@/data/images";
import { site } from "@/data/site";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";

const values = [
  { icon: ShieldCheck, title: "Integrity", text: "We report what is true, including what did not work." },
  { icon: Lightbulb, title: "Curiosity", text: "We ask better questions before building answers." },
  { icon: Users, title: "Collaboration", text: "Students, mentors and partners build together." },
  { icon: Target, title: "Accountability", text: "Clear owners, milestones and evidence." },
  { icon: HeartHandshake, title: "Inclusion", text: "Every student can find a meaningful role." },
  { icon: Sprout, title: "Care for the environment", text: "Technology in service of people and the planet." },
];

export default function About() {
  useDocumentTitle("About");
  return (
    <>
      <PageHeader
        eyebrow="About us"
        title="Turning purpose into measurable progress."
        lead={`Sustainability Intelligence is an initiative of ${site.organization} (${site.organizationMotto}) at ${site.institution}, connecting students, mentors, research and technology for sustainability impact.`}
        crumbs={[{ label: "Home", to: "/" }, { label: "About" }]}
        image={images.studio}
      />

      <section className="py-24 lg:py-32">
        <div className="container-page grid items-center gap-14 lg:grid-cols-2 lg:gap-20">
          <ImageReveal src={images.team} alt="The Microcosm student team" className="aspect-[4/3] rounded-card shadow-lift" />
          <Reveal>
            <span className="eyebrow text-ocean">
              <span className="h-px w-6 bg-ocean" aria-hidden /> Who we are
            </span>
            <h2 className="mt-4 text-[clamp(1.9rem,3.6vw,3rem)] leading-tight font-bold">A student team with real responsibility.</h2>
            <p className="mt-6 text-[1.05rem] leading-relaxed text-muted">
              We are a team that grew through the Microcosm Amplified Track. Together we have worked on 13 projects across sustainability, livestock and
              livelihood: a centralized Sustainability Dashboard for the campus, Dairy CV for dairy livestock, and computer vision for elephant conservation and
              human–elephant conflict mitigation with the Lakshmi Mittal and Family South Asia Institute, Harvard University.
            </p>
            <p className="mt-4 text-[1.05rem] leading-relaxed text-muted">
              Our work is supported by {site.institution} and the {site.partners.join(", ")}.
            </p>
          </Reveal>
        </div>
      </section>

      <section className="bg-white py-24 lg:py-32">
        <div className="container-page">
          <SectionHeading eyebrow="Vision, mission and approach" title="What guides our work." align="center" />
          <Stagger className="mt-14 grid gap-6 md:grid-cols-3">
            {[
              { icon: Eye, title: "Vision", text: "A campus and community where sustainability decisions are guided by evidence, and where students lead the way." },
              { icon: Target, title: "Mission", text: "Give students real responsibility on real projects, supported by mentors, data and responsible technology, to create measurable impact." },
              { icon: Compass, title: "Our approach", text: "Learn by contributing. Plan monthly, deliver weekly, document everything. Share knowledge openly and protect data responsibly." },
            ].map(({ icon: Icon, title, text }) => (
              <StaggerItem key={title} className="rounded-card border border-line bg-cloud p-8">
                <Icon className="size-7 text-ocean" aria-hidden />
                <h3 className="mt-6 text-2xl font-bold">{title}</h3>
                <p className="mt-3 leading-relaxed text-muted">{text}</p>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      <section className="py-24 lg:py-32">
        <div className="container-page">
          <SectionHeading eyebrow="Core values" title="How we work together." align="split" lead="Values are only useful when they change behaviour. These are the ones we hold each other to." />
          <Stagger className="mt-14 grid gap-px overflow-hidden rounded-card border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
            {values.map(({ icon: Icon, title, text }) => (
              <StaggerItem key={title} className="bg-white p-8 transition-colors hover:bg-cloud">
                <Icon className="size-6 text-aqua" aria-hidden />
                <h3 className="mt-5 text-lg font-bold">{title}</h3>
                <p className="mt-2 text-muted">{text}</p>
              </StaggerItem>
            ))}
          </Stagger>
          <Reveal className="mt-14 flex flex-wrap gap-3">
            <ButtonLink to="/projects">
              See our projects <ArrowNudge />
            </ButtonLink>
            <ButtonLink to="/get-involved" variant="secondary">
              Get involved
            </ButtonLink>
          </Reveal>
        </div>
      </section>
    </>
  );
}
