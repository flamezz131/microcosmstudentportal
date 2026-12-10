import { motion } from "motion/react";
import { ArrowRight, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";
import { Avatar } from "@/components/common/Avatar";
import { DemoBadge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { Student } from "@/types";

/** Student profile card used in the Amplified Tracks carousel and the student directory. */
export function StudentCard({ student, className }: { student: Student; className?: string }) {
  return (
    <motion.article whileHover={{ y: -6 }} transition={{ type: "spring", stiffness: 300, damping: 24 }} className={cn("spotlight group relative flex h-full flex-col overflow-hidden rounded-card border border-line bg-white shadow-soft transition-shadow hover:shadow-lift", className)}>
      <div className="relative flex h-36 items-end bg-[linear-gradient(135deg,var(--color-navy)_0%,var(--color-tide)_45%,var(--color-ocean)_80%,var(--color-aqua)_120%)] px-6 pb-0">
        <div className="absolute inset-0 opacity-25 [background-image:radial-gradient(circle_at_1px_1px,white_1px,transparent_0)] [background-size:18px_18px]" aria-hidden />
        <Avatar initials={student.initials} hue={student.hue} size="lg" className="relative translate-y-1/2 ring-4 ring-white transition-transform duration-500 group-hover:scale-105" />
        <div className="absolute top-4 right-4">{student.isDemo && <DemoBadge light />}</div>
      </div>
      <div className="flex flex-1 flex-col px-6 pt-14 pb-6">
        <h3 className="text-xl font-bold">
          <Link to={`/students/${student.id}`} className="after:absolute after:inset-0 focus-visible:outline-none">
            {student.name}
          </Link>
        </h3>
        <p className="mt-1 text-sm text-muted">
          {student.department} · {student.year}
        </p>
        <dl className="mt-5 grid grid-cols-2 gap-x-4 gap-y-3 border-t border-line pt-5 text-sm">
          <div>
            <dt className="text-[0.68rem] font-semibold tracking-wider text-muted uppercase">Track</dt>
            <dd className="mt-0.5 font-medium">{student.track}</dd>
          </div>
          <div>
            <dt className="text-[0.68rem] font-semibold tracking-wider text-muted uppercase">Role</dt>
            <dd className="mt-0.5 font-medium">{student.role}</dd>
          </div>
          <div className="col-span-2">
            <dt className="text-[0.68rem] font-semibold tracking-wider text-muted uppercase">Project</dt>
            <dd className="mt-0.5 font-medium">{student.project}</dd>
          </div>
        </dl>
        <ul className="mt-4 space-y-1.5">
          {student.highlights.slice(0, 2).map((h) => (
            <li key={h} className="flex gap-2 text-sm text-muted">
              <Sparkles className="mt-0.5 size-3.5 shrink-0 text-aqua" aria-hidden />
              {h}
            </li>
          ))}
        </ul>
        <span className="mt-auto inline-flex items-center gap-1.5 pt-5 text-sm font-semibold text-ocean">
          View profile <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden />
        </span>
      </div>
    </motion.article>
  );
}
