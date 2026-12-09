import { Check } from "lucide-react";
import { Reveal, Stagger, StaggerItem } from "@/components/animations/Reveal";
import { PageHeader } from "@/components/common/PageHeader";
import { SectionHeading } from "@/components/common/SectionHeading";
import { ArrowNudge, ButtonLink } from "@/components/ui/button";
import { images } from "@/data/images";
import { audiences, journeySteps } from "@/data/involvement";
import { openDomains } from "@/data/site";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";

const details: Record<string, { id: string; points: string[] }> = {
  Students: { id: "students", points: ["Attend the recruitment orientation", "Choose one of the open domains", "Get a mentor and a project team", "Plan monthly, deliver weekly, build your portfolio"] },
  Mentors: { id: "mentors", points: ["Guide a small team of students", "Review submissions and give structured feedback", "Help plan monthly milestones with student leads", "Share domain expertise in workshops"] },
  "Organizational Partners": { id: "partners", points: ["Co-design research and field projects", "Host students on real problems", "Share data and expertise responsibly", "Present outcomes together"] },
};

export default function GetInvolved() {
  useDocumentTitle("Get Involved");
  return (
    <>
      <PageHeader
        eyebrow="Get involved"
        title="Find your place in the work."
        lead="Whether you are building skills, sharing expertise or proposing a partnership, there is a clear path to contribution."
        crumbs={[{ label: "Home", to: "/" }, { label: "Get Involved" }]}
        image={images.volunteer}
      />
      <section className="py-20 lg:py-28">
        <div className="container-page">
          <SectionHeading eyebrow="The journey" title="Eight steps to measurable impact." align="center" />
          <Stagger className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {journeySteps.map((s, i) => (
              <StaggerItem key={s} className="rounded-card border border-line bg-white p-6 shadow-soft">
                <span className="font-display text-3xl font-bold text-glow">{String(i + 1).padStart(2, "0")}</span>
                <p className="mt-3 font-semibold">{s}</p>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>
      <section className="bg-white py-20 lg:py-28">
        <div className="container-page space-y-6">
          {audiences.map(({ icon: Icon, title, text, cta }) => {
            const d = details[title]!;
            return (
              <Reveal key={title}>
                <article id={d.id} className="grid scroll-mt-28 gap-8 rounded-card border border-line bg-cloud p-8 sm:p-10 lg:grid-cols-[1fr_1fr_auto] lg:items-center">
                  <div>
                    <span className="grid size-12 place-items-center rounded-[12px] bg-ocean text-white">
                      <Icon className="size-6" aria-hidden />
                    </span>
                    <h2 className="mt-5 text-2xl font-bold">For {title.toLowerCase()}</h2>
                    <p className="mt-2 text-muted">{text}</p>
                  </div>
                  <ul className="space-y-2.5">
                    {d.points.map((p) => (
                      <li key={p} className="flex gap-2.5">
                        <Check className="mt-0.5 size-4 shrink-0 text-aqua" aria-hidden /> {p}
                      </li>
                    ))}
                  </ul>
                  <ButtonLink to={`/contact?type=${encodeURIComponent(title === "Students" ? "Student enquiry" : title === "Mentors" ? "Mentor enquiry" : "Partnership enquiry")}`}>
                    {cta} <ArrowNudge />
                  </ButtonLink>
                </article>
              </Reveal>
            );
          })}
        </div>
      </section>
      <section className="py-20 lg:py-28">
        <div className="container-page">
          <SectionHeading eyebrow="Open domains" title="What you can work on." />
          <ul className="mt-8 flex flex-wrap gap-2">
            {openDomains.map((d) => (
              <li key={d} className="rounded-full border border-line bg-white px-4 py-2 text-sm">
                {d}
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
