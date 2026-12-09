import { CheckCircle2 } from "lucide-react";
import { ImageReveal } from "@/components/animations/ImageReveal";
import { Reveal, Stagger, StaggerItem } from "@/components/animations/Reveal";
import { PageHeader } from "@/components/common/PageHeader";
import { SectionHeading } from "@/components/common/SectionHeading";
import { CardGridSkeleton, ErrorState } from "@/components/common/States";
import { StudentCarousel } from "@/components/sections/home/StudentCarousel";
import { ArrowNudge, ButtonLink } from "@/components/ui/button";
import { trackJourney, trackPillars } from "@/data/amplified";
import { images } from "@/data/images";
import { openDomains, whyJoin } from "@/data/site";
import { useAsync } from "@/hooks/useAsync";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { contentService } from "@/services/content";

export default function AmplifiedTracks() {
  useDocumentTitle("Amplified Tracks");
  const students = useAsync(contentService.listStudents, []);
  return (
    <>
      <PageHeader
        eyebrow="Microcosm Amplified Tracks"
        title="Amplifying potential. Inspiring innovation."
        lead="Learn. Explore. Solve real problems. Pick your domain, learn from domain experts and turn your skills into real-world solutions."
        crumbs={[{ label: "Home", to: "/" }, { label: "Programs", to: "/programs" }, { label: "Amplified Tracks" }]}
        image={images.coding}
      >
        <ButtonLink to="/get-involved#students" variant="light">
          Apply to a track <ArrowNudge />
        </ButtonLink>
      </PageHeader>

      <section className="py-24 lg:py-32">
        <div className="container-page">
          <SectionHeading eyebrow="The program" title="Eight parts of one development journey." align="split" lead="“Your next project could be your next opportunity.” Amplified Tracks combines capability development with real project responsibility." />
          <Stagger className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {trackPillars.map(({ icon: Icon, title, text }) => (
              <StaggerItem key={title} className="spotlight rounded-card border border-line bg-white p-7 shadow-soft transition-shadow hover:shadow-lift">
                <Icon className="size-6 text-ocean" aria-hidden />
                <h3 className="mt-5 text-lg font-bold">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{text}</p>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      <section className="bg-white py-24 lg:py-32">
        <div className="container-page grid gap-14 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
          <div>
            <SectionHeading eyebrow="Open domains" title="Pick your domain." />
            <Stagger className="mt-8 space-y-3">
              {openDomains.map((d) => (
                <StaggerItem key={d} className="flex items-center gap-3 rounded-[12px] border border-line bg-cloud px-5 py-4 font-medium">
                  <CheckCircle2 className="size-5 shrink-0 text-aqua" aria-hidden /> {d}
                </StaggerItem>
              ))}
            </Stagger>
          </div>
          <div>
            <ImageReveal src={images.recruitmentPoster} alt="Microcosm Tech & Research Team recruitment poster" className="mx-auto aspect-[4/5] max-w-md rounded-card shadow-lift" />
            <Stagger className="mt-8 grid gap-4 sm:grid-cols-3">
              {whyJoin.map((w) => (
                <StaggerItem key={w.title} className="rounded-[12px] bg-frost p-5">
                  <h3 className="font-bold">{w.title}</h3>
                  <p className="mt-1 text-sm text-muted">{w.text}</p>
                </StaggerItem>
              ))}
            </Stagger>
          </div>
        </div>
      </section>

      <section className="py-24 lg:py-32">
        <div className="container-page">
          <SectionHeading eyebrow="Your journey" title="From orientation to verified growth." align="center" />
          <ol className="relative mx-auto mt-14 max-w-3xl border-l border-glow pl-8">
            {trackJourney.map((s, i) => (
              <Reveal key={s.title} delay={i * 0.05} className="relative pb-10 last:pb-0">
                <span className="absolute top-0 -left-[49px] grid size-9 place-items-center rounded-full border border-glow bg-white font-display text-sm font-bold text-ocean">{i + 1}</span>
                <h3 className="text-xl font-bold">{s.title}</h3>
                <p className="mt-1.5 text-muted">{s.text}</p>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      <section id="students" className="grain bg-navy py-24 text-white lg:py-32">
        <div className="container-page">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
            <SectionHeading eyebrow="Students" title="Meet the people behind the progress." tone="light" lead="Demonstration profiles: consented, verified profiles will replace these." />
            <ButtonLink to="/students" variant="outline-light">
              View All Students <ArrowNudge />
            </ButtonLink>
          </div>
          {students.status === "loading" && <CardGridSkeleton />}
          {students.status === "error" && <ErrorState onRetry={students.retry} />}
          {students.status === "success" && <StudentCarousel students={students.data} tone="dark" />}
        </div>
      </section>
    </>
  );
}
