import { Avatar } from "@/components/common/Avatar";
import { cn } from "@/lib/utils";
import type { Student } from "@/types";

/** A student: photo (or initials), name, year and department. Nothing else, and no profile link. */
export function StudentCard({ student, className }: { student: Student; className?: string }) {
  return (
    <article className={cn("flex h-full flex-col items-center rounded-xl border border-line bg-white px-5 py-7 text-center", className)}>
      <Avatar initials={student.initials} hue={student.hue} src={student.photo} size="lg" className="size-24 text-2xl ring-4 ring-sand" />
      <h3 className="mt-5 text-lg leading-snug font-semibold text-ink">{student.name}</h3>
      <p className="mt-1.5 text-sm font-medium text-clay">{student.year}</p>
      <p className="mt-0.5 text-sm leading-snug text-muted">{student.department}</p>
    </article>
  );
}
