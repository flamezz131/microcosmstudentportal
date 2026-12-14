import { AnimatePresence, motion } from "motion/react";
import { useLayoutEffect, useRef, useState } from "react";
import { StudentCard } from "@/components/cards/StudentCard";
import { Reveal, Stagger, StaggerItem } from "@/components/animations/Reveal";
import { SplitText } from "@/components/animations/SplitText";
import { CardGridSkeleton, ErrorState } from "@/components/common/States";
import { Button } from "@/components/ui/button";
import { useAsync } from "@/hooks/useAsync";
import { contentService } from "@/services/content";
import type { Student } from "@/types";

/**
 * The students the home page shows before "View all students" (listed by id, so the list's order in
 * students.ts never decides who is here). Everyone else goes into the year groups below.
 */
const FIRST = new Set([
  "deepak-m",
  "dhanya-v-i",
  "krishna-kumar-r",
  "m-v-yashvanthkumar",
  "mukesh-r",
  "nivedha-k",
  "shruthi-v",
  "swathi-s",
  "vivekha-e",
]);

/** Order of the year groups under "View all students": 3rd year first, then 2nd year. */
const YEARS = ["3rd year", "2nd year"];

/** Students left out of the home page "View all students" list (they still appear on the Students page). */
const HIDDEN = new Set(["deivasri-m", "prema-d", "sarvika-k"]);

/**
 * Amplified Track students: the FIRST nine in a grid, sorted by name; "View all students" reveals everyone else
 * in place, grouped by year (3rd year, then 2nd year) and sorted by name within each group
 * ("Show fewer" folds them away again).
 */
export function FeaturedStudents() {
  const { status, data, retry } = useAsync(contentService.listStudents, []);
  const [showAll, setShowAll] = useState(false);
  const all = data ?? [];
  const byName = (a: Student, b: Student) => a.name.localeCompare(b.name, "en", { sensitivity: "base" });
  const first = all.filter((s) => FIRST.has(s.id)).sort(byName);
  const rest = all.filter((s) => !FIRST.has(s.id) && !HIDDEN.has(s.id));
  const groups = YEARS.map((year) => ({ year, students: rest.filter((s) => s.year === year).sort(byName) })).filter((g) => g.students.length > 0);

  // Every card (and black text panel) in the section gets the height of the tallest one (across all grids), and again whenever the layout resizes.
  const sectionRef = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const root = sectionRef.current;
    if (!root) return;
    const equalize = () => {
      // the black text panels too, so every name sits at the same height whatever the department length
      for (const selector of ["[data-student-card]", "[data-student-panel]"]) {
        const items = Array.from(root.querySelectorAll<HTMLElement>(selector));
        items.forEach((c) => (c.style.minHeight = ""));
        const tallest = Math.max(0, ...items.map((c) => c.offsetHeight));
        items.forEach((c) => (c.style.minHeight = `${tallest}px`));
      }
    };
    equalize();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(equalize);
    observer.observe(root);
    return () => observer.disconnect();
  }, [status, showAll]);

  return (
    <section ref={sectionRef} id="students" aria-labelledby="students-title" className="bg-(--students-bg) py-16 lg:py-20">
      <div className="container-page">
        <Reveal>
          <span className="sr-only">Amplified Track students</span>
          <div className="flex items-center gap-4 sm:gap-6">
            <span aria-hidden className="h-px min-w-6 flex-1 bg-ink/30" />
            <h2 id="students-title" className="text-center text-[clamp(1.75rem,3.4vw,2.6rem)] leading-[1.06] font-bold tracking-[-0.01em] text-ink">
              <SplitText text="The people who make it happen" />
            </h2>
            <span aria-hidden className="h-px min-w-6 flex-1 bg-ink/30" />
          </div>
        </Reveal>

        {status === "loading" && <CardGridSkeleton className="mt-10" count={4} />}
        {status === "error" && (
          <div className="mt-10">
            <ErrorState onRetry={retry} />
          </div>
        )}
        {status === "success" && (
          <>
            <Stagger className="mx-auto mt-10 flex max-w-[66rem] flex-wrap justify-center gap-5" gap={0.06}>
              {first.map((s) => (
                <StaggerItem key={s.id} from="scale" className="w-full max-w-[16.5rem] sm:max-w-none sm:w-[calc((100%-2.5rem)/3)] lg:w-[calc((100%-3.75rem)/4)]">
                  <StudentCard student={s} tone="section" />
                </StaggerItem>
              ))}
            </Stagger>

            <AnimatePresence initial={false}>
              {showAll && rest.length > 0 && (
                <motion.div
                  id="more-students"
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 8 }}
                  transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                >
                  {groups.map((g) => (
                    <section key={g.year} aria-labelledby={`students-${g.year.charAt(0)}`} className="mt-12">
                      <div className="flex items-center gap-4 sm:gap-6">
                        <span aria-hidden className="h-px min-w-6 flex-1 bg-ink/30" />
                        <h3 id={`students-${g.year.charAt(0)}`} className="text-center font-display text-2xl leading-[1.06] font-bold tracking-[-0.01em] text-ink sm:text-[30px]">
                          Student members from {g.year}
                        </h3>
                        <span aria-hidden className="h-px min-w-6 flex-1 bg-ink/30" />
                      </div>
                      <ul className="mx-auto mt-6 flex max-w-[66rem] flex-wrap justify-center gap-5">
                        {g.students.map((s) => (
                          <li key={s.id} className="w-full max-w-[16.5rem] sm:max-w-none sm:w-[calc((100%-2.5rem)/3)] lg:w-[calc((100%-3.75rem)/4)]">
                            <StudentCard student={s} tone="section" />
                          </li>
                        ))}
                      </ul>
                    </section>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>

            {rest.length > 0 && (
              <div className="mt-10 flex justify-center">
                <Button variant="secondary" className="bg-(--students-button)" onClick={() => setShowAll((v) => !v)} aria-expanded={showAll} aria-controls="more-students">
                  {showAll ? "Show fewer" : `View all students (${first.length + rest.length})`}
                </Button>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
