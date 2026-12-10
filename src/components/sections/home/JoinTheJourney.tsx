import { Building2, GraduationCap, Users } from "lucide-react";
import { Reveal, Stagger, StaggerItem } from "@/components/animations/Reveal";
import { SectionHeading } from "@/components/common/SectionHeading";
import { ArrowNudge, ButtonLink } from "@/components/ui/button";
import { openDomains, site } from "@/data/site";

const groups = [
  {
    icon: GraduationCap,
    title: "Students",
    lead: "Learn by building",
    text: "Join an Amplified Track, pick a domain and grow through real, mentored project work.",
    points: ["Choose a domain you care about", "Own real tasks on live projects", "Build a verified portfolio"],
    cta: "Join as a student",
    to: "/get-involved#students",
    domains: openDomains,
  },
  {
    icon: Users,
    title: "Mentors",
    lead: "Guide the next builders",
    text: "Share your expertise, guide student teams and help projects deliver measurable outcomes.",
    points: ["Guide student teams", "Share domain expertise", "Review milestones and results"],
    cta: "Become a mentor",
    to: "/get-involved#mentors",
  },
  {
    icon: Building2,
    title: "Organisations",
    lead: "Partner for real impact",
    text: "Collaborate on research, field projects and programmes, as international partners already do.",
    points: ["Research collaboration", "Field projects with communities", "Programmes and events"],
    cta: "Partner with us",
    to: "/get-involved#partners",
    partners: [...site.partners, "Lakshmi Mittal and Family South Asia Institute, Harvard University"],
  },
];

/** Students, mentors and organisations: the three groups that walk the journey together. */
export function JoinTheJourney() {
  return (
    <section id="people" aria-labelledby="people-title" className="py-24 lg:py-32">
      <div className="container-page">
        <SectionHeading eyebrow="Walk it with us" title={<span id="people-title">Students, mentors and organisations, side by side.</span>} align="center" lead="The journey does not belong to one group. Pick the role that fits you." />
        <Stagger className="mt-16 grid gap-12 md:grid-cols-3 md:gap-0 md:divide-x md:divide-line" gap={0.12}>
          {groups.map(({ icon: Icon, title, lead, text, points, cta, to, partners, domains }) => (
            <StaggerItem key={title} className="flex flex-col md:px-9 md:first:pl-0 md:last:pr-0">
              <span className="grid size-14 place-items-center rounded-lg bg-ocean text-white shadow-soft">
                <Icon className="size-7" aria-hidden />
              </span>
              <p className="mt-6 text-xs font-semibold tracking-[0.16em] text-ocean uppercase">{lead}</p>
              <h3 className="mt-2 text-3xl font-bold">{title}</h3>
              <p className="mt-3 leading-relaxed text-muted">{text}</p>
              <ul className="mt-6 space-y-2.5 text-sm text-ink">
                {points.map((pt) => (
                  <li key={pt} className="flex items-start gap-3">
                    <span className="mt-2 size-1.5 shrink-0 rounded-full bg-aqua" aria-hidden />
                    {pt}
                  </li>
                ))}
              </ul>
              {domains && (
                <div className="mt-6">
                  <p className="text-[0.68rem] font-semibold tracking-[0.16em] text-muted uppercase">Open domains</p>
                  <ul className="mt-3 flex flex-wrap gap-2">
                    {domains.map((d) => (
                      <li key={d} className="rounded-full border border-line px-3 py-1.5 text-xs text-ink transition-colors hover:border-ocean/50">
                        {d}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {partners && (
                <ul className="mt-6 flex flex-wrap gap-2" aria-label="Current partners">
                  {partners.map((p) => (
                    <li key={p} className="rounded-full border border-line px-3 py-1.5 text-xs text-muted">
                      {p}
                    </li>
                  ))}
                </ul>
              )}
              <Reveal className="mt-auto pt-8">
                <ButtonLink to={to} variant="secondary">
                  {cta} <ArrowNudge />
                </ButtonLink>
              </Reveal>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  );
}
