import { Check } from "lucide-react";
import { useParams } from "react-router-dom";
import { ProjectCard } from "@/components/cards/ProjectCard";
import { ImageReveal } from "@/components/animations/ImageReveal";
import { Reveal, Stagger, StaggerItem } from "@/components/animations/Reveal";
import { PageHeader } from "@/components/common/PageHeader";
import { EmptyState } from "@/components/common/States";
import { ArrowNudge, ButtonLink } from "@/components/ui/button";
import { getProgram } from "@/data/programs";
import { projects } from "@/data/projects";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import NotFound from "@/pages/public/NotFound";

export default function ProgramDetail() {
  const { slug = "" } = useParams();
  const program = getProgram(slug);
  useDocumentTitle(program?.title ?? "Program not found");
  if (!program) return <NotFound />;
  const related = projects.filter((p) => p.programSlug === program.slug);

  return (
    <>
      <PageHeader eyebrow="Program" title={program.title} lead={program.description} crumbs={[{ label: "Home", to: "/" }, { label: "Programs", to: "/programs" }, { label: program.title }]} image={program.image} />
      <section className="py-20 lg:py-28">
        <div className="container-page grid gap-14 lg:grid-cols-[1fr_1.1fr] lg:gap-20">
          <ImageReveal src={program.image} alt={program.imageAlt} className="aspect-[4/3] rounded-card shadow-lift" />
          <Reveal className="grid content-center gap-10 sm:grid-cols-2">
            <div>
              <h2 className="text-xs font-semibold tracking-[0.14em] uppercase">Objectives</h2>
              <ul className="mt-4 space-y-3">
                {program.objectives.map((o) => (
                  <li key={o} className="flex gap-2.5 text-muted">
                    <Check className="mt-1 size-4 shrink-0 text-aqua" aria-hidden />
                    {o}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h2 className="text-xs font-semibold tracking-[0.14em] uppercase">Key activities</h2>
              <ul className="mt-4 space-y-3">
                {program.activities.map((a) => (
                  <li key={a} className="flex gap-2.5 text-muted">
                    <span className="mt-2.5 size-1.5 shrink-0 rounded-full bg-glow" aria-hidden />
                    {a}
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        </div>
      </section>
      <section className="bg-white py-20 lg:py-28">
        <div className="container-page">
          <h2 className="text-[clamp(1.7rem,3vw,2.4rem)] font-bold">Projects in this program</h2>
          {related.length ? (
            <Stagger className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {related.map((p) => (
                <StaggerItem key={p.slug}>
                  <ProjectCard project={p} className="h-full" />
                </StaggerItem>
              ))}
            </Stagger>
          ) : (
            <div className="mt-10">
              <EmptyState title="Projects coming soon" text="Projects for this program will be listed here once they are published." />
            </div>
          )}
          <ButtonLink to="/get-involved" className="mt-12">
            Join this program <ArrowNudge />
          </ButtonLink>
        </div>
      </section>
    </>
  );
}
