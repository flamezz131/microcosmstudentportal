import { ChevronLeft, ChevronRight } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { StudentCard } from "@/components/cards/StudentCard";
import { cn } from "@/lib/utils";
import type { Student } from "@/types";

/**
 * Horizontal student carousel built on native scroll-snap (touch, trackpad and
 * keyboard friendly), with previous / next buttons that scroll one card at a time.
 */
export function StudentCarousel({ students, tone = "light" }: { students: Student[]; tone?: "light" | "dark" }) {
  const track = useRef<HTMLUListElement>(null);
  const [edges, setEdges] = useState({ start: true, end: false });

  const update = useCallback(() => {
    const el = track.current;
    if (!el) return;
    setEdges({ start: el.scrollLeft < 8, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 8 });
  }, []);

  useEffect(() => {
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, [update, students.length]);

  const scrollBy = (dir: 1 | -1) => {
    const el = track.current;
    const card = el?.querySelector("li");
    if (!el || !card) return;
    el.scrollBy({ left: dir * (card.getBoundingClientRect().width + 24), behavior: "smooth" });
  };

  const btn = cn(
    "grid size-11 place-items-center rounded-full border transition-colors disabled:cursor-not-allowed disabled:opacity-35",
    tone === "dark" ? "border-white/25 text-white hover:bg-white/10" : "border-line bg-white text-ink hover:border-glow",
  );

  return (
    <div>
      <ul ref={track} onScroll={update} className="no-scrollbar -mx-5 flex snap-x snap-mandatory gap-6 overflow-x-auto scroll-smooth px-5 pt-2 pb-6 sm:-mx-8 sm:px-8 lg:-mx-12 lg:px-12" aria-label="Featured students">
        {students.map((s) => (
          <li key={s.id} className="w-[min(20rem,82vw)] shrink-0 snap-start">
            <StudentCard student={s} />
          </li>
        ))}
      </ul>
      <div className="mt-2 flex gap-2">
        <button className={btn} onClick={() => scrollBy(-1)} disabled={edges.start} aria-label="Previous students">
          <ChevronLeft className="size-5" />
        </button>
        <button className={btn} onClick={() => scrollBy(1)} disabled={edges.end} aria-label="Next students">
          <ChevronRight className="size-5" />
        </button>
      </div>
    </div>
  );
}
