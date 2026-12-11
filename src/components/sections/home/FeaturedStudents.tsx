import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import { Reveal, Stagger, StaggerItem } from "@/components/animations/Reveal";
import { SplitText } from "@/components/animations/SplitText";
import { Avatar } from "@/components/common/Avatar";
import { CardGridSkeleton, ErrorState } from "@/components/common/States";
import { DemoBadge } from "@/components/ui/badge";
import { ArrowNudge, ButtonLink } from "@/components/ui/button";
import { useAsync } from "@/hooks/useAsync";
import { contentService } from "@/services/content";

/** Featured students: four plain profile cards in a row. Still, readable, nothing swinging. */
export function FeaturedStudents() {
  const { status, data, retry } = useAsync(contentService.listStudents, []);
  const students = data?.slice(0, 4) ?? [];
  return (
    <section id="students" aria-labelledby="students-title" className="bg-[#dbe8dc] py-20 lg:py-28 [html[data-theme=night]_&]:bg-[#17261e]">
      <div className="container-page">
        <Reveal className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <span className="sr-only">Featured students</span>
            <h2 id="students-title" className="max-w-xl text-[clamp(2rem,4vw,3.1rem)] leading-[1.06] font-bold tracking-[-0.01em]">
              <SplitText text="The people who make it happen." />
            </h2>
            <p className="mt-3 text-sm text-muted">Demonstration profiles: real, consented profiles will replace these.</p>
          </div>
          <ButtonLink to="/students" variant="secondary">
            View all students <ArrowNudge />
          </ButtonLink>
        </Reveal>

        {status === "loading" && <CardGridSkeleton className="mt-12" count={3} />}
        {status === "error" && (
          <div className="mt-12">
            <ErrorState onRetry={retry} />
          </div>
        )}
        {status === "success" && (
          <Stagger className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4" gap={0.08}>
            {students.map((s) => (
              <StaggerItem key={s.id} from="scale">
                <article className="group relative flex h-full flex-col rounded-xl border border-line bg-white p-6 transition-[border-color,transform] duration-300 hover:-translate-y-0.5 hover:border-ocean">
                  <div className="flex items-start justify-between">
                    <Avatar initials={s.initials} hue={s.hue} size="lg" />
                    <ArrowUpRight className="size-5 text-muted transition-colors group-hover:text-ocean" aria-hidden />
                  </div>
                  <p className="mt-5 text-[0.68rem] font-semibold tracking-[0.14em] text-ocean uppercase">{s.role}</p>
                  <h3 className="mt-1 text-lg font-semibold">
                    <Link to={`/students/${s.id}`} className="after:absolute after:inset-0 focus-visible:outline-none">
                      {s.name}
                    </Link>
                  </h3>
                  <p className="mt-0.5 text-xs text-muted">
                    {s.department} · {s.year}
                  </p>
                  <div className="mt-auto border-t border-line pt-4">
                    <p className="mt-5 text-[0.65rem] font-semibold tracking-wider text-muted uppercase">Project</p>
                    <p className="mt-0.5 text-sm font-medium">{s.project}</p>
                    {s.isDemo && (
                      <span className="mt-3 flex">
                        <DemoBadge />
                      </span>
                    )}
                  </div>
                </article>
              </StaggerItem>
            ))}
          </Stagger>
        )}
      </div>
    </section>
  );
}
