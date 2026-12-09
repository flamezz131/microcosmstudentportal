import { ProjectCard } from "@/components/cards/ProjectCard";
import { Stagger, StaggerItem } from "@/components/animations/Reveal";
import { SectionHeading } from "@/components/common/SectionHeading";
import { CardGridSkeleton, ErrorState } from "@/components/common/States";
import { ArrowNudge, ButtonLink } from "@/components/ui/button";
import { useAsync } from "@/hooks/useAsync";
import { cn } from "@/lib/utils";
import { contentService } from "@/services/content";

/** Editorial project portfolio: one large lead project and four supporting cards. */
export function FeaturedProjects() {
  const { status, data, retry } = useAsync(contentService.listProjects, []);
  const featured = data?.slice(0, 5) ?? [];
  return (
    <section aria-labelledby="projects-title" className="bg-white py-24 lg:py-32">
      <div className="container-page">
        <SectionHeading
          eyebrow="Featured projects"
          title={<span id="projects-title">13 projects. Real problems, real partners.</span>}
          lead="Selected work across campus sustainability, livestock, livelihood, environmental intelligence and AI."
          align="split"
          action={
            <ButtonLink to="/projects" variant="secondary">
              Explore all projects <ArrowNudge />
            </ButtonLink>
          }
        />
        {status === "loading" && <CardGridSkeleton className="mt-14" />}
        {status === "error" && (
          <div className="mt-14">
            <ErrorState onRetry={retry} />
          </div>
        )}
        {status === "success" && (
          <Stagger className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {featured.map((p, i) => (
              <StaggerItem key={p.slug} className={cn(i === 0 && "md:col-span-2 lg:row-span-2")}>
                <ProjectCard project={p} large={i === 0} className="h-full" />
              </StaggerItem>
            ))}
          </Stagger>
        )}
      </div>
    </section>
  );
}
