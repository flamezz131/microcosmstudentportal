import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { SafeImage } from "@/components/common/SafeImage";
import type { GalleryPhoto } from "@/data/gallery";
import { cn } from "@/lib/utils";

const AUTOPLAY_MS = 4500;
const controlButton = "grid size-11 place-items-center rounded-full border border-line text-ink transition-colors hover:border-clay hover:text-clay";

/**
 * Photo carousel that switches by itself, one photo at a time: photos only, no captions or counters.
 * A large stage on the left crossfades to the next photo every few seconds (and back to the first after
 * the last); on large screens the next two photos wait on the right and can be clicked.
 * Autoplay pauses only while a mouse is over the stage photo, and waits while the carousel is off
 * screen or the browser tab is hidden (it carries on when they come back). It does not run for visitors
 * who ask for reduced motion. Each photo is shown once at a time.
 */
export function TeamCarousel({ photos, label }: { photos: GalleryPhoto[]; label: string }) {
  const count = photos.length;
  const [active, setActive] = useState(0);
  const go = (i: number) => setActive(((i % count) + count) % count);

  const root = useRef<HTMLDivElement>(null);
  const [hoverStage, setHoverStage] = useState(false);
  const [onScreen, setOnScreen] = useState(false);
  const [tabVisible, setTabVisible] = useState(() => typeof document === "undefined" || !document.hidden);
  const [reduceMotion] = useState(() => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  // On screen: at least a quarter of the carousel is in view.
  useEffect(() => {
    const el = root.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setOnScreen(true);
      return;
    }
    const io = new IntersectionObserver(([entry]) => setOnScreen(!!entry?.isIntersecting), { threshold: 0.25 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Tab visibility is state, so autoplay re-arms by itself when the visitor comes back to the tab.
  useEffect(() => {
    const onChange = () => setTabVisible(!document.hidden);
    document.addEventListener("visibilitychange", onChange);
    return () => document.removeEventListener("visibilitychange", onChange);
  }, []);

  const running = !reduceMotion && count > 1 && !hoverStage && onScreen && tabVisible;
  useEffect(() => {
    if (!running) return;
    // One timer per photo: it restarts on every switch (also a manual one), so each photo gets the full interval.
    const timer = window.setTimeout(() => setActive((a) => (a + 1) % count), AUTOPLAY_MS);
    return () => window.clearTimeout(timer);
  }, [running, active, count]);

  if (count === 0) return null;
  const photo = photos[active]!;
  const queue = Array.from({ length: Math.min(2, count - 1) }, (_, k) => (active + k + 1) % count);

  return (
    <div ref={root} role="region" aria-roledescription="carousel" aria-label={label} className="container-page">
      <div className={cn("grid gap-4 lg:h-[32rem] lg:grid-rows-[minmax(0,1fr)] lg:gap-5", queue.length > 0 && "lg:grid-cols-[1.75fr_1fr]")}>
        {/* Stage: the current photo, crossfading to the next. A mouse over it pauses the slideshow. */}
        <div
          role="group"
          aria-roledescription="slide"
          aria-label={`${active + 1} of ${count}: ${photo.title}`}
          onPointerEnter={(e) => e.pointerType === "mouse" && setHoverStage(true)}
          onPointerLeave={() => setHoverStage(false)}
          className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-navy sm:aspect-[16/10] lg:aspect-auto lg:h-full"
        >
          <AnimatePresence initial={false}>
            <motion.div key={photo.src} className="absolute inset-0" initial={{ opacity: 0, scale: 1.04 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}>
              <SafeImage src={photo.src} alt={photo.alt} loading="eager" style={{ objectPosition: photo.position }} className="size-full object-cover" />
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Queue: the next photos, smaller; click one to show it. Large screens only. */}
        {queue.length > 0 && (
          <ul className="hidden gap-4 lg:grid lg:gap-5" style={{ gridTemplateRows: `repeat(${queue.length}, minmax(0, 1fr))` }}>
            {queue.map((i) => {
              const p = photos[i]!;
              return (
                <li key={p.src} className="min-h-0">
                  <button type="button" onClick={() => go(i)} aria-label={`Show photo ${i + 1}: ${p.title}`} className="group relative block size-full overflow-hidden rounded-2xl bg-navy">
                    <SafeImage src={p.src} alt="" style={{ objectPosition: p.position }} className="absolute inset-0 size-full object-cover opacity-80 transition-[opacity,transform] duration-700 group-hover:scale-[1.04] group-hover:opacity-100" />
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {count > 1 && (
        <div className="mt-6 flex justify-end gap-2">
          <button type="button" onClick={() => go(active - 1)} aria-label="Previous photo" className={controlButton}>
            <ArrowLeft className="size-4" aria-hidden />
          </button>
          <button type="button" onClick={() => go(active + 1)} aria-label="Next photo" className={controlButton}>
            <ArrowRight className="size-4" aria-hidden />
          </button>
        </div>
      )}
    </div>
  );
}
