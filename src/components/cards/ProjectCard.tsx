import { motion } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import { SafeImage } from "@/components/common/SafeImage";
import { getEdition, projectPopupPath } from "@/data/projects";
import { DemoBadge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { Project } from "@/types";

const statusTone: Record<Project["status"], string> = {
  Launched: "bg-ocean",
  Developed: "bg-ocean",
  Ongoing: "bg-aqua",
  "Ongoing — Phase II": "bg-aqua",
  "Prototype Developed": "bg-glow",
  Planned: "bg-amber",
};

/**
 * Editorial project card: cover image (when there is one), status, summary. Clicking anywhere on it calls `onOpen`,
 * which shows the project's details in a popup (ProjectDetailsModal); there is no separate project page.
 * Without `onOpen` the card links to the Projects page with this project's popup open.
 */
export function ProjectCard({ project, className, large = false, onOpen }: { project: Project; className?: string; large?: boolean; onOpen?: (project: Project) => void }) {
  // A poster or logo (imageFit "contain") is shown whole, on its own background.
  const poster = project.imageFit === "contain";
  return (
    <motion.article whileHover={{ y: -6 }} transition={{ type: "spring", stiffness: 300, damping: 24 }} className={cn("spotlight group relative flex min-w-0 flex-col overflow-hidden rounded-card border border-line bg-white shadow-soft transition-shadow duration-300 hover:shadow-lift", className)}>
      {project.image ? (
        <div className={cn("relative overflow-hidden", large ? "aspect-[16/10]" : "aspect-[4/3]")} style={{ backgroundColor: project.imageBackdrop }}>
          <SafeImage src={project.image} alt={project.imageAlt} style={{ objectPosition: project.imagePosition }} className={cn("size-full transition-transform duration-[900ms] ease-out group-hover:scale-[1.06]", poster ? "object-contain p-4" : "object-cover")} />
          {/* A soft fade at the bottom of photos; a whole poster (contain) is shown as it is. */}
          {!poster && <div className="absolute inset-0 bg-gradient-to-t from-abyss/50 via-transparent to-transparent" />}
          {project.isDemo && (
            <div className="absolute top-4 left-4 flex gap-2">
              <DemoBadge light />
            </div>
          )}
        </div>
      ) : (
        // No photo: a text card, with the Amplified edition on a soft band where the photo would be.
        <div className="flex flex-wrap items-center gap-2 border-b border-line bg-sand px-6 py-4">
          <span className="text-[0.7rem] font-semibold tracking-[0.14em] text-earth uppercase">{getEdition(project.edition)?.label}</span>
          {project.isDemo && <DemoBadge />}
        </div>
      )}
      <div className="flex flex-1 flex-col p-6">
        <span className="inline-flex items-center gap-2 text-xs font-medium text-muted">
          <span className={cn("size-1.5 rounded-full", statusTone[project.status])} aria-hidden />
          {project.status}
        </span>
        {project.partner ? (
          <span className="mt-1 text-xs leading-snug text-ocean">With {project.partner}</span>
        ) : (
          project.developedFor && <span className="mt-1 text-xs leading-snug text-ocean">For {project.developedFor}</span>
        )}
        <h3 className={cn("mt-3 font-bold text-ink", large ? "text-2xl" : "text-xl")}>
          {onOpen ? (
            <button type="button" onClick={() => onOpen(project)} aria-haspopup="dialog" className="text-left after:absolute after:inset-0 focus-visible:outline-none">
              {project.title}
            </button>
          ) : (
            <Link to={projectPopupPath(project.slug)} className="after:absolute after:inset-0 focus-visible:outline-none">
              {project.title}
            </Link>
          )}
        </h3>
        {/* A text card has no photo, so it shows more of the summary and the focus areas in that space. */}
        <p className={cn("mt-2 text-[0.95rem] leading-relaxed text-muted", project.image ? "line-clamp-3" : "line-clamp-6")}>{project.summary}</p>
        {!project.image && project.focusAreas.length > 0 && (
          <ul className="mt-4 flex flex-wrap gap-1.5" aria-label="Focus areas">
            {project.focusAreas.slice(0, 4).map((f) => (
              <li key={f} className="rounded-full bg-sand px-2.5 py-1 text-[0.7rem] font-medium text-ink">
                {f}
              </li>
            ))}
          </ul>
        )}
        <span className="mt-auto inline-flex items-center gap-1.5 pt-6 text-sm font-semibold text-ocean">
          View details
          <ArrowUpRight className="size-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden />
        </span>
      </div>
    </motion.article>
  );
}
