import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { StudentCard } from "@/components/cards/StudentCard";
import { Reveal, Stagger, StaggerItem } from "@/components/animations/Reveal";
import { SplitText } from "@/components/animations/SplitText";
import { CardGridSkeleton, ErrorState } from "@/components/common/States";
import { Button } from "@/components/ui/button";
import { useAsync } from "@/hooks/useAsync";
import { contentService } from "@/services/content";

/** How many students the home page shows before "View all students". */
const FIRST = 8;

/**
 * Amplified Track students: the first eight in a grid; "View all students" reveals everyone else
 * in place (and "Show fewer" folds them away again).
 */
export function FeaturedStudents() {
  const { status, data, retry } = useAsync(contentService.listStudents, []);
  const [showAll, setShowAll] = useState(false);
  const all = data ?? [];
  const first = all.slice(0, FIRST);
  const rest = all.slice(FIRST);
  return (
    <section id="students" aria-labelledby="students-title" className="bg-sand py-16 lg:py-20">
      <div className="container-page">
        <Reveal>
          <span className="sr-only">Amplified Track students</span>
          <h2 id="students-title" className="max-w-xl text-[clamp(2rem,4vw,3.1rem)] leading-[1.06] font-bold tracking-[-0.01em]">
            <SplitText text="The people who make it happen." />
          </h2>
        </Reveal>

        {status === "loading" && <CardGridSkeleton className="mt-10" count={4} />}
        {status === "error" && (
          <div className="mt-10">
            <ErrorState onRetry={retry} />
          </div>
        )}
        {status === "success" && (
          <>
            <Stagger className="mt-10 grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-4" gap={0.06}>
              {first.map((s) => (
                <StaggerItem key={s.id} from="scale">
                  <StudentCard student={s} />
                </StaggerItem>
              ))}
            </Stagger>

            <AnimatePresence initial={false}>
              {showAll && rest.length > 0 && (
                <motion.ul
                  id="more-students"
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 8 }}
                  transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                  className="mt-4 grid grid-cols-2 gap-4 sm:mt-5 sm:gap-5 lg:grid-cols-4"
                >
                  {rest.map((s) => (
                    <li key={s.id}>
                      <StudentCard student={s} />
                    </li>
                  ))}
                </motion.ul>
              )}
            </AnimatePresence>

            {rest.length > 0 && (
              <div className="mt-10 flex justify-center">
                <Button variant="secondary" onClick={() => setShowAll((v) => !v)} aria-expanded={showAll} aria-controls="more-students">
                  {showAll ? "Show fewer" : `View all students (${all.length})`}
                </Button>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
