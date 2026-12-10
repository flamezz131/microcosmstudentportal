import { useSearchParams } from "react-router-dom";
import { ProjectCard } from "@/components/cards/ProjectCard";
import { Stagger, StaggerItem } from "@/components/animations/Reveal";
import { PageHeader } from "@/components/common/PageHeader";
import { CardGridSkeleton, EmptyState, ErrorState } from "@/components/common/States";
import { images } from "@/data/images";
import { categoryFilters } from "@/data/projects";
import { useAsync } from "@/hooks/useAsync";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { cn } from "@/lib/utils";
import { contentService } from "@/services/content";

export default function Projects() {
  useDocumentTitle("Projects");
  const [params, setParams] = useSearchParams();
  const active = categoryFilters.find((c) => c.key === params.get("category")) ?? categoryFilters[0]!;
  const { status, data, retry } = useAsync(contentService.listProjects, []);
  const list = (data ?? []).filter((p) => !active.match || p.category === active.match);

  return (
    <>
      <PageHeader
        eyebrow="Projects"
        title="Ideas made useful through disciplined action."
        lead="15+ projects across campus sustainability, livestock, livelihood, environmental intelligence and AI. Featured projects are listed below; more are being added."
        crumbs={[{ label: "Home", to: "/" }, { label: "Projects" }]}
        image={images.fieldResearch}
      />
      <section className="py-16 lg:py-24">
        <div className="container-page">
          <div role="group" aria-label="Filter projects by category" className="flex flex-wrap gap-2">
            {categoryFilters.map((c) => (
              <button
                key={c.key}
                onClick={() => setParams(c.key === "all" ? {} : { category: c.key })}
                aria-pressed={active.key === c.key}
                className={cn("rounded-full border px-4 py-2 text-sm font-medium transition-colors", active.key === c.key ? "border-ocean bg-ocean text-white" : "border-line bg-white hover:border-glow")}
              >
                {c.label}
              </button>
            ))}
          </div>
          <div className="mt-10">
            {status === "loading" && <CardGridSkeleton count={6} />}
            {status === "error" && <ErrorState onRetry={retry} />}
            {status === "success" &&
              (list.length ? (
                <Stagger key={active.key} className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {list.map((p) => (
                    <StaggerItem key={p.slug}>
                      <ProjectCard project={p} className="h-full" />
                    </StaggerItem>
                  ))}
                </Stagger>
              ) : (
                <EmptyState title="No projects in this category yet" text="More of our 15+ projects will be published here soon." />
              ))}
          </div>
        </div>
      </section>
    </>
  );
}
