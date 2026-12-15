import { motion, useInView } from "motion/react";
import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from "react";
import type { GalleryPhoto } from "@/data/gallery";
import { cn } from "@/lib/utils";

/** True on screens at least 768px wide, where the photos are laid out as a scattered collage. */
const WIDE = "(min-width: 768px)";
function useWide() {
  return useSyncExternalStore(
    (onChange) => {
      const m = window.matchMedia(WIDE);
      m.addEventListener("change", onChange);
      return () => m.removeEventListener("change", onChange);
    },
    () => window.matchMedia(WIDE).matches,
    () => true,
  );
}

/** Faint contour lines on the green panel, like a field map. */
const contours = `url("data:image/svg+xml,${encodeURIComponent(
  "<svg xmlns='http://www.w3.org/2000/svg' width='640' height='420' viewBox='0 0 640 420'><g fill='none' stroke='white' stroke-opacity='0.06' stroke-width='2'>" +
    "<path d='M-20 70 C 110 10 230 130 360 70 S 560 20 660 90'/><path d='M-20 150 C 120 90 240 210 370 150 S 570 100 660 170'/>" +
    "<path d='M-20 240 C 100 190 250 300 380 240 S 560 190 660 260'/><path d='M-20 330 C 130 270 250 390 390 330 S 570 280 660 350'/>" +
    "</g></svg>",
)}")`;

type Move = { x: number; y: number };

/**
 * Team photos as a scattered collage on a green panel. On large screens, pointing at a photo (or giving it
 * keyboard focus) straightens it, brings it to the front, enlarges it and draws it a little toward the
 * centre, while the photos around it slide outward to make room; moving away settles everything back.
 * Each frame has the photo's own proportions, so the whole photo shows. On phones: a tilted two-column grid.
 */
export function PhotoCollage({ photos, label }: { photos: GalleryPhoto[]; label: string }) {
  const area = useRef<HTMLDivElement>(null);
  const wide = useWide();
  const inView = useInView(area, { once: true, margin: "0px 0px -15% 0px" });
  // After the photos have floated in, later moves start at once (no stagger).
  const [settled, setSettled] = useState(false);
  useEffect(() => {
    if (!inView) return;
    const t = window.setTimeout(() => setSettled(true), 400 + photos.length * 80);
    return () => window.clearTimeout(t);
  }, [inView, photos.length]);

  const [focus, setFocus] = useState<{ index: number; moves: Move[] } | null>(null);

  const activate = (index: number) => {
    const el = area.current;
    if (!wide || !el) return;
    const { width: W, height: H } = el.getBoundingClientRect();
    // Photo centres from the layout (not from the moving frames), so nothing drifts.
    const centres = photos.map(({ collage: c, aspect }) => ({ x: ((c.left + c.width / 2) / 100) * W, y: (c.top / 100) * H + ((c.width / 100) * W) / aspect / 2 }));
    const own = centres[index]!;
    const push = W * 0.075;
    const moves = centres.map((p, j) => {
      if (j === index) return { x: (W / 2 - own.x) * 0.2, y: (H / 2 - own.y) * 0.2 };
      const dx = p.x - own.x;
      const dy = p.y - own.y;
      const d = Math.hypot(dx, dy) || 1;
      // Nearby photos move further than distant ones.
      const strength = push * Math.max(0.3, 1 - d / (W * 0.65));
      return { x: (dx / d) * strength, y: (dy / d) * strength };
    });
    setFocus({ index, moves });
  };
  const reset = () => setFocus(null);

  return (
    <div className="relative overflow-hidden rounded-[2rem] bg-[#1c5c39] px-4 py-8 sm:px-8 md:px-12 md:py-14" style={{ backgroundImage: contours, backgroundSize: "640px 420px" }}>
      <div ref={area} role="region" aria-label={label} onPointerLeave={reset} className="relative grid grid-cols-2 gap-3 sm:gap-5 md:block md:aspect-[2.1/1]">
        {photos.map((p, i) => {
          const active = focus?.index === i;
          const move = (wide && focus?.moves[i]) || { x: 0, y: 0 };
          const tilt = wide ? p.collage.rotate : p.collage.rotate * 0.5;
          return (
            <motion.figure
              key={p.src}
              tabIndex={0}
              aria-label={p.alt}
              onPointerEnter={(e) => e.pointerType === "mouse" && activate(i)}
              onFocus={() => activate(i)}
              onBlur={reset}
              className={cn(
                "relative overflow-hidden rounded-xl bg-navy ring-1 ring-black/10 outline-none focus-visible:ring-2 focus-visible:ring-glow md:absolute md:top-[var(--t)] md:left-[var(--l)] md:w-[var(--w)]",
                "transition-shadow duration-500",
                active ? "shadow-[0_34px_80px_-24px_rgb(0_0_0/0.75)]" : "shadow-[0_16px_36px_-18px_rgb(0_0_0/0.6)]",
              )}
              style={{ "--l": `${p.collage.left}%`, "--t": `${p.collage.top}%`, "--w": `${p.collage.width}%`, aspectRatio: p.aspect, zIndex: active ? 40 : 10 + i } as CSSProperties}
              initial={{ opacity: 0, y: 40, rotate: tilt * 2.5, scale: 0.92 }}
              animate={inView ? { opacity: 1, x: move.x, y: move.y, rotate: active ? 0 : tilt, scale: active ? 1.42 : 1 } : { opacity: 0, y: 40, rotate: tilt * 2.5, scale: 0.92 }}
              transition={{ type: "spring", stiffness: 190, damping: 24, mass: 0.9, delay: settled ? 0 : 0.08 * i }}
            >
              <img src={p.src} alt="" loading="lazy" decoding="async" draggable={false} className="size-full object-cover select-none" />
            </motion.figure>
          );
        })}
      </div>
    </div>
  );
}
