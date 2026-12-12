import { useSearchParams } from "react-router-dom";
import { ProjectCard } from "@/components/cards/ProjectCard";
import { ProjectDetailsModal } from "@/components/cards/ProjectDetailsModal";
import { Reveal, Stagger, StaggerItem } from "@/components/animations/Reveal";
import { PageHeader } from "@/components/common/PageHeader";
import { CardGridSkeleton, EmptyState, ErrorState } from "@/components/common/States";
import { images } from "@/data/images";
import { categoryFilters, editions, projectsIntro } from "@/data/projects";
import { useAsync } from "@/hooks/useAsync";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { cn } from "@/lib/utils";
import { contentService } from "@/services/content";

/**
 * Project portfolio, divided into Amplified 1.0 and Amplified 2.0. "All" shows both groups, one after the other.
 * A card opens the project's details in a popup; ?project=<slug> in the address keeps it open, so Back closes it
 * and links from other pages (for example a student profile) can open one project directly.
 */
export default function Projects() {
  useDocumentTitle("Projects");
  const [params, setParams] = useSearchParams();
  const active = categoryFilters.find((c) => c.key === params.get("category")) ?? categoryFilters[0]!;
  const { status, data, retry } = useAsync(contentService.listProjects, []);
  const shown = editions.filter((e) => !active.match || e.key === active.match);
  const openSlug = params.get("project");
  const openProject = (data ?? []).find((p) => p.slug === openSlug) ?? null;
  const setOpen = (slug: string | null) =>
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (slug) next.set("project", slug);
        else next.delete("project");
        return next;
      },
      { preventScrollReset: true },
    );

  return (
    <>
      <PageHeader eyebrow="Projects" title={projectsIntro.title} lead={projectsIntro.lead} crumbs={[{ label: "Home", to: "/" }, { label: "Projects" }]} image={images.fieldResearch} />
      <section className="py-16 lg:py-24">
        <div className="container-page">
          <div role="group" aria-label="Filter projects by Amplified edition" className="flex flex-wrap gap-2">
            {categoryFilters.map((c) => (
              <button
                key={c.key}
                onClick={() => setParams(c.key === "all" ? {} : { category: c.key }, { preventScrollReset: true })}
                aria-pressed={active.key === c.key}
                className={cn("rounded-full border px-4 py-2 text-sm font-medium transition-colors", active.key === c.key ? "border-ocean bg-ocean text-white" : "border-line bg-white hover:border-glow")}
              >
                {c.label}
              </button>
            ))}
          </div>

          {status === "loading" && <CardGridSkeleton className="mt-10" count={6} />}
          {status === "error" && (
            <div className="mt-10">
              <ErrorState onRetry={retry} />
            </div>
          )}
          {status === "success" &&
            shown.map((edition) => {
              const list = (data ?? []).filter((p) => p.edition === edition.key);
              return (
                <section key={edition.key} aria-labelledby={`edition-${edition.key}`} className="mt-14 first-of-type:mt-10">
                  <Reveal className="max-w-3xl border-l-2 border-clay pl-5">
                    <h2 id={`edition-${edition.key}`} className="text-[clamp(1.6rem,3vw,2.3rem)] leading-tight font-bold text-ink">
                      {edition.label} <span className="text-base font-medium text-muted">· {list.length} projects</span>
                    </h2>
                    <p className="mt-1 font-semibold text-ocean">{edition.tagline}</p>
                    <p className="mt-3 leading-relaxed text-muted">{edition.intro}</p>
                  </Reveal>
                  {list.length ? (
                    <Stagger key={`${active.key}-${edition.key}`} className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                      {list.map((p) => (
                        <StaggerItem key={p.slug}>
                          <ProjectCard project={p} className="h-full" onOpen={(project) => setOpen(project.slug)} />
                        </StaggerItem>
                      ))}
                    </Stagger>
                  ) : (
                    <div className="mt-8">
                      <EmptyState title="No projects in this edition yet" text="Projects will be published here soon." />
                    </div>
                  )}
                </section>
              );
            })}
        </div>
      </section>
      <ProjectDetailsModal project={openProject} onClose={() => setOpen(null)} onSelect={(slug) => setOpen(slug)} />
    </>
  );
}
