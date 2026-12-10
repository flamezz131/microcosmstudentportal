import { trackPillars } from "@/data/amplified";

const N = trackPillars.length;
/** Two copies in a row, so the strip can loop without a visible jump. */
const ITEMS = [...trackPillars, ...trackPillars];

/**
 * The Amplified Track features as a strip of boxes that moves along on its own, with no buttons.
 * Four boxes show at a time on large screens (two on tablets, one on phones). It pauses while the
 * pointer or keyboard focus is on it, and stays still if the visitor has asked for reduced motion.
 */
export function PillarCarousel() {
  return (
    <div role="group" aria-label="Amplified Track features" className="group overflow-hidden [--n:1] [mask-image:linear-gradient(90deg,transparent,black_5%,black_95%,transparent)] sm:[--n:2] lg:[--n:4]">
      <ul
        className="flex animate-[mc-marquee_26s_linear_infinite] group-focus-within:[animation-play-state:paused] group-hover:[animation-play-state:paused] motion-reduce:animate-none"
        style={{ width: `calc(${ITEMS.length} * 100% / var(--n))` }}
      >
        {ITEMS.map(({ icon: Icon, title, text }, k) => (
          <li key={k} tabIndex={k < N ? 0 : -1} className="px-2 outline-none lg:px-2.5" style={{ width: `${100 / ITEMS.length}%` }} aria-hidden={k >= N ? true : undefined}>
            <article className="flex h-full min-h-[14rem] flex-col rounded-lg border border-line bg-white p-6 shadow-soft">
              <div className="flex items-center justify-between">
                <span className="grid size-11 place-items-center rounded-md bg-frost text-ocean">
                  <Icon className="size-5" aria-hidden />
                </span>
              </div>
              <h3 className="mt-5 text-lg leading-snug font-semibold text-ink">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{text}</p>
            </article>
          </li>
        ))}
      </ul>
    </div>
  );
}
