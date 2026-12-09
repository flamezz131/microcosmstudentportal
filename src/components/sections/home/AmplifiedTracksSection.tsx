import { ImageReveal } from "@/components/animations/ImageReveal";
import { Reveal, Stagger, StaggerItem } from "@/components/animations/Reveal";
import { CardGridSkeleton, ErrorState } from "@/components/common/States";
import { StudentCarousel } from "@/components/sections/home/StudentCarousel";
import { ArrowNudge, ButtonLink } from "@/components/ui/button";
import { images } from "@/data/images";
import { trackPillars } from "@/data/amplified";
import { openDomains } from "@/data/site";
import { useAsync } from "@/hooks/useAsync";
import { contentService } from "@/services/content";



/** Amplified Tracks: the flagship student development program, with featured student carousel. */
export function AmplifiedTracksSection() {
  const students = useAsync(contentService.listStudents, []);
  return (
    <section aria-labelledby="amplified-title" className="grain relative overflow-hidden bg-navy py-24 text-white lg:py-32">
      <div className="pointer-events-none absolute -top-40 left-1/3 -z-10 size-[640px] rounded-full bg-aqua/20 blur-[140px]" aria-hidden />
      <div className="container-page">
        <div className="grid items-end gap-12 lg:grid-cols-[1.1fr_0.9fr] lg:gap-20">
          <Reveal>
            <span className="eyebrow text-glow">
              <span className="h-px w-6 bg-glow" aria-hidden />
              Microcosm Amplified Tracks
            </span>
            <h2 id="amplified-title" className="mt-4 text-[clamp(2.3rem,5vw,4.2rem)] leading-[1.02] font-bold">
              Amplifying Potential. <span className="text-glow italic">Inspiring Innovation.</span>
            </h2>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-white/72">
              Amplified Tracks is how students grow at Microcosm: pick a domain, learn from domain experts and turn skills into real-world solutions, with
              mentors, milestones and real responsibility.
            </p>
          </Reveal>
          <ImageReveal src={images.studyGroup} alt="Students learning together (reference photo)" className="aspect-[16/11] rounded-card ring-1 ring-white/15" />
        </div>

        <Stagger className="mt-20 grid gap-px overflow-hidden rounded-card border border-white/10 bg-white/10 sm:grid-cols-2 lg:grid-cols-4" gap={0.06}>
          {trackPillars.map(({ icon: Icon, title, text }) => (
            <StaggerItem key={title} className="spotlight spotlight-dark group bg-navy p-7 transition-colors duration-300 hover:bg-tide">
              <Icon className="size-6 text-glow transition-transform duration-300 group-hover:-translate-y-0.5" aria-hidden />
              <h3 className="mt-5 text-lg font-bold">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-white/62">{text}</p>
            </StaggerItem>
          ))}
        </Stagger>

        <Reveal className="mt-16">
          <h3 className="text-xs font-semibold tracking-[0.16em] text-glow uppercase">Open domains</h3>
          <ul className="mt-4 flex flex-wrap gap-2">
            {openDomains.map((d) => (
              <li key={d} className="rounded-full border border-white/15 bg-white/5 px-4 py-2 text-sm text-white/85 transition-colors hover:border-glow/60 hover:bg-white/10">
                {d}
              </li>
            ))}
          </ul>
        </Reveal>

        <div className="mt-24">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-6">
            <div>
              <h3 className="text-[clamp(1.6rem,3vw,2.4rem)] font-bold">Featured students</h3>
              <p className="mt-2 text-sm text-white/60">Demonstration profiles: real, consented profiles will replace these.</p>
            </div>
            <ButtonLink to="/students" variant="outline-light">
              View All Students <ArrowNudge />
            </ButtonLink>
          </div>
          {students.status === "loading" && <CardGridSkeleton count={3} />}
          {students.status === "error" && <ErrorState onRetry={students.retry} />}
          {students.status === "success" && <StudentCarousel students={students.data} tone="dark" />}
        </div>
      </div>
    </section>
  );
}
