import { CheckCircle2, Circle, Handshake } from "lucide-react";
import { useParams } from "react-router-dom";
import { ProjectCard } from "@/components/cards/ProjectCard";
import { ImageReveal } from "@/components/animations/ImageReveal";
import { Reveal } from "@/components/animations/Reveal";
import { PageHeader } from "@/components/common/PageHeader";
import { ErrorState } from "@/components/common/States";
import { Badge, DemoBadge } from "@/components/ui/badge";
import { ArrowNudge, ButtonLink } from "@/components/ui/button";
import { getProgram } from "@/data/programs";
import { projects } from "@/data/projects";
import { useAsync } from "@/hooks/useAsync";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { PageFallback } from "@/components/common/PageFallback";
import NotFound from "@/pages/public/NotFound";
import { contentService } from "@/services/content";

export default function ProjectDetails() {
  const { slug = "" } = useParams();
  const { status, data: project, retry } = useAsync(() => contentService.getProject(slug), [slug]);
  useDocumentTitle(project?.title ?? "Project");

  if (status === "loading") return <div className="min-h-screen bg-navy pt-40"><PageFallback /></div>;
  if (status === "error") return <div className="container-page pt-40 pb-20"><ErrorState onRetry={retry} /></div>;
  if (!project) return <NotFound />;

  const program = getProgram(project.programSlug);
  const related = projects.filter((p) => p.slug !== project.slug && p.programSlug === project.programSlug).slice(0, 3);

  return (
    <>
      <PageHeader eyebrow={project.category} title={project.title} lead={project.summary} crumbs={[{ label: "Home", to: "/" }, { label: "Projects", to: "/projects" }, { label: project.title }]} image={project.image} imagePosition={project.imagePosition}>
        <div className="flex flex-wrap gap-2">
          <Badge tone="light">Status: {project.status}</Badge>
          {program && <Badge tone="light">{program.title}</Badge>}
          {project.isDemo && <DemoBadge light />}
        </div>
      </PageHeader>

      <section className="py-16 lg:py-24">
        <div className="container-page grid gap-12 lg:grid-cols-[1fr_20rem]">
          <article className="space-y-12">
            <ImageReveal src={project.image} alt={project.imageAlt} objectPosition={project.imagePosition} className="aspect-[16/9] rounded-card shadow-lift" />
            <Reveal>
              <h2 className="text-2xl font-bold">Overview</h2>
              <p className="mt-4 text-[1.05rem] leading-relaxed text-muted">{project.description}</p>
            </Reveal>
            <div className="grid gap-10 sm:grid-cols-2">
              <Reveal>
                <h2 className="text-xs font-semibold tracking-[0.14em] uppercase">Objectives</h2>
                <ul className="mt-4 space-y-3">
                  {project.objectives.map((o) => (
                    <li key={o} className="flex gap-2.5 text-muted">
                      <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-aqua" aria-hidden /> {o}
                    </li>
                  ))}
                </ul>
              </Reveal>
              <Reveal delay={0.1}>
                <h2 className="text-xs font-semibold tracking-[0.14em] uppercase">Approach</h2>
                <ul className="mt-4 space-y-3">
                  {project.methods.map((m) => (
                    <li key={m} className="flex gap-2.5 text-muted">
                      <span className="mt-2 size-1.5 shrink-0 rounded-full bg-glow" aria-hidden /> {m}
                    </li>
                  ))}
                </ul>
              </Reveal>
            </div>
          </article>

          <aside className="space-y-6 lg:sticky lg:top-28 lg:h-fit">
            {project.partner && (
              <div className="rounded-card border border-line bg-white p-6 shadow-soft">
                <Handshake className="size-5 text-ocean" aria-hidden />
                <h2 className="mt-3 text-xs font-semibold tracking-[0.14em] text-muted uppercase">In collaboration with</h2>
                <p className="mt-1 font-semibold">{project.partner}</p>
              </div>
            )}
            {project.milestones.length > 0 && (
              <div className="rounded-card border border-line bg-white p-6 shadow-soft">
                <h2 className="text-xs font-semibold tracking-[0.14em] text-muted uppercase">Milestones</h2>
                <ul className="mt-4 space-y-3">
                  {project.milestones.map((m) => (
                    <li key={m.title} className="flex gap-2.5 text-sm">
                      {m.done ? <CheckCircle2 className="size-4 shrink-0 text-aqua" aria-label="Done" /> : <Circle className="size-4 shrink-0 text-line" aria-label="Planned" />}
                      <span className={m.done ? "text-ink" : "text-muted"}>{m.title}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {project.team.some((t) => t.count > 0) && (
              <div className="rounded-card border border-line bg-white p-6 shadow-soft">
                <h2 className="text-xs font-semibold tracking-[0.14em] text-muted uppercase">Team</h2>
                <ul className="mt-4 space-y-2 text-sm">
                  {project.team.map((t) => (
                    <li key={t.role} className="flex justify-between">
                      <span className="text-muted">{t.role}</span>
                      <span className="font-semibold">{t.count}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <ButtonLink to="/contact" className="w-full">
              Ask about this project <ArrowNudge />
            </ButtonLink>
          </aside>
        </div>
      </section>

      {related.length > 0 && (
        <section className="bg-white py-16 lg:py-24">
          <div className="container-page">
            <h2 className="text-[clamp(1.6rem,3vw,2.2rem)] font-bold">Related projects</h2>
            <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {related.map((p) => (
                <ProjectCard key={p.slug} project={p} className="h-full" />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
