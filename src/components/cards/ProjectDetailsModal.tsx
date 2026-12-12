import { ArrowRight, Building2, CheckCircle2, Handshake, Info } from "lucide-react";
import { useEffect, useRef } from "react";
import { Modal } from "@/components/common/Modal";
import { SafeImage } from "@/components/common/SafeImage";
import { Badge, DemoBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getEdition, nextPhase, previousPhase } from "@/data/projects";
import type { Project } from "@/types";

/** Text blocks in the popup are justified, with hyphenation so justified lines do not open wide gaps. */
const justified = "text-justify hyphens-auto";

/**
 * Everything about one project, in a popup over the current page (there is no separate project page).
 * `onSelect` switches the popup to another project, used for the Phase I / Phase II link.
 */
export function ProjectDetailsModal({ project, onClose, onSelect }: { project: Project | null; onClose: () => void; onSelect: (slug: string) => void }) {
  const bodyRef = useRef<HTMLDivElement>(null);
  // Switching to the other phase keeps the popup open: start the new project at the top.
  useEffect(() => {
    bodyRef.current?.closest<HTMLElement>("[role=dialog]")?.scrollTo({ top: 0 });
  }, [project?.slug]);

  const edition = project ? getEdition(project.edition) : undefined;
  const before = project ? previousPhase(project) : undefined;
  const after = project ? nextPhase(project) : undefined;
  const phase = before ? { label: "Phase I in Amplified 1.0", project: before } : after ? { label: "Continues in Amplified 2.0", project: after } : null;

  return (
    <Modal open={!!project} onClose={onClose} title={project?.title ?? ""} size="lg" focusPanel>
      {project && (
        <div ref={bodyRef}>
          <div className="flex flex-wrap gap-2">
            {edition && <Badge tone="outline">{edition.label}</Badge>}
            <Badge tone="outline">{project.status}</Badge>
            {project.isDemo && <DemoBadge />}
          </div>
          {project.image && (
            <div className="mt-5 aspect-[16/7] overflow-hidden rounded-card" style={{ backgroundColor: project.imageBackdrop }}>
              <SafeImage src={project.image} alt={project.imageAlt} style={{ objectPosition: project.imagePosition }} className={`size-full ${project.imageFit === "contain" ? "object-contain" : "object-cover"}`} />
            </div>
          )}

          <p className={`mt-6 text-[1.05rem] leading-relaxed text-ink ${justified}`}>{project.summary}</p>
          {project.description && <p className={`mt-4 leading-relaxed text-muted ${justified}`}>{project.description}</p>}

          <div className="mt-8 grid gap-8 sm:grid-cols-[1.4fr_1fr]">
            <section>
              <h3 className="text-xs font-semibold tracking-[0.14em] uppercase">What it aims to do</h3>
              <ul className="mt-4 space-y-3">
                {project.objectives.map((o) => (
                  <li key={o} className={`flex gap-2.5 text-muted ${justified}`}>
                    <CheckCircle2 className="mt-1 size-4 shrink-0 text-clay" aria-hidden />
                    <span>{o}</span>
                  </li>
                ))}
              </ul>
            </section>
            <section>
              <h3 className="text-xs font-semibold tracking-[0.14em] uppercase">Focus areas</h3>
              <ul className="mt-4 flex flex-wrap gap-2">
                {project.focusAreas.map((f) => (
                  <li key={f} className="rounded-full bg-sand px-3 py-1 text-xs font-medium text-ink">
                    {f}
                  </li>
                ))}
              </ul>
            </section>
          </div>

          {(project.partner || project.developedFor || project.note) && (
            <dl className="mt-8 space-y-4 border-t border-line pt-6 text-sm">
              {project.partner && (
                <div className="flex gap-3">
                  <Handshake className="mt-0.5 size-4 shrink-0 text-ocean" aria-hidden />
                  <dt className="w-36 shrink-0 text-muted">In collaboration with</dt>
                  <dd className="font-medium">{project.partner}</dd>
                </div>
              )}
              {project.developedFor && (
                <div className="flex gap-3">
                  <Building2 className="mt-0.5 size-4 shrink-0 text-ocean" aria-hidden />
                  <dt className="w-36 shrink-0 text-muted">Developed for</dt>
                  <dd className="font-medium">{project.developedFor}</dd>
                </div>
              )}
              {project.note && (
                <div className="flex gap-3">
                  <Info className="mt-0.5 size-4 shrink-0 text-ocean" aria-hidden />
                  <dt className="sr-only">Note</dt>
                  <dd className={`leading-relaxed text-muted ${justified}`}>{project.note}</dd>
                </div>
              )}
            </dl>
          )}

          <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-6">
            {phase ? (
              <button type="button" onClick={() => onSelect(phase.project.slug)} className="group inline-flex items-center gap-2 text-left text-sm font-semibold text-ocean">
                <span>
                  <span className="block text-xs font-medium text-muted">{phase.label}</span>
                  {phase.project.title}
                </span>
                <ArrowRight className="size-4 shrink-0 transition-transform group-hover:translate-x-0.5" aria-hidden />
              </button>
            ) : (
              <span />
            )}
            <Button variant="secondary" onClick={onClose}>
              Close
            </Button>
          </div>
        </div>
      )}
    </Modal>
  );
}
