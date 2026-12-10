import { motion } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import { SafeImage } from "@/components/common/SafeImage";
import { Badge, DemoBadge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { Project } from "@/types";

const statusTone: Record<Project["status"], string> = {
  Active: "bg-aqua",
  Pilot: "bg-glow",
  Planning: "bg-amber",
  Completed: "bg-ocean",
};

/** Editorial project card: cover image, category, status, summary, link to the detail page. */
export function ProjectCard({ project, className, large = false }: { project: Project; className?: string; large?: boolean }) {
  return (
    <motion.article whileHover={{ y: -6 }} transition={{ type: "spring", stiffness: 300, damping: 24 }} className={cn("spotlight group relative flex min-w-0 flex-col overflow-hidden rounded-card border border-line bg-white shadow-soft transition-shadow duration-300 hover:shadow-lift", className)}>
      <div className={cn("relative overflow-hidden", large ? "aspect-[16/10]" : "aspect-[4/3]")}>
        <SafeImage src={project.image} alt={project.imageAlt} style={{ objectPosition: project.imagePosition }} className="size-full object-cover transition-transform duration-[900ms] ease-out group-hover:scale-[1.06]" />
        <div className="absolute inset-0 bg-gradient-to-t from-abyss/50 via-transparent to-transparent" />
        <div className="absolute top-4 left-4 flex gap-2">
          <Badge tone="light">{project.category}</Badge>
          {project.isDemo && <DemoBadge light />}
        </div>
      </div>
      <div className="flex flex-1 flex-col p-6">
        <span className="inline-flex items-center gap-2 text-xs font-medium text-muted">
          <span className={cn("size-1.5 rounded-full", statusTone[project.status])} aria-hidden />
          {project.status}
        </span>
        {project.partner && <span className="mt-1 text-xs leading-snug text-ocean">With {project.partner}</span>}
        <h3 className={cn("mt-3 font-bold text-ink", large ? "text-2xl" : "text-xl")}>
          <Link to={`/projects/${project.slug}`} className="after:absolute after:inset-0 focus-visible:outline-none">
            {project.title}
          </Link>
        </h3>
        <p className="mt-2 line-clamp-3 text-[0.95rem] leading-relaxed text-muted">{project.summary}</p>
        <span className="mt-auto inline-flex items-center gap-1.5 pt-6 text-sm font-semibold text-ocean">
          Explore project
          <ArrowUpRight className="size-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden />
        </span>
      </div>
    </motion.article>
  );
}
