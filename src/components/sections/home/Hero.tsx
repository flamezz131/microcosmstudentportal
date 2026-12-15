import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { ChevronDown } from "lucide-react";
import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { SafeImage } from "@/components/common/SafeImage";
import { HERO_LOGO_SLOT_ID } from "@/components/navigation/HomeLogoDock";
import { images } from "@/data/images";
import { site } from "@/data/site";
import { easeOut } from "@/lib/motion";
import { cn } from "@/lib/utils";

/** Soft pastel buttons with a lighter border, like a printed ticket. */
const button =
  "inline-flex h-12 items-center justify-center gap-2 rounded-xl border-2 px-8 font-grotesk text-base font-medium tracking-[-0.01em] transition-[background-color,transform,box-shadow] duration-300 hover:-translate-y-0.5 hover:shadow-[0_10px_30px_-12px_rgb(0_0_0/0.6)]";

/** Small "Scroll" cue: three down-chevrons that light up one after another, like ">>>" turned down. */
function ScrollCue({ onClick }: { onClick: () => void }) {
  const reduce = useReducedMotion();
  return (
    <button type="button" onClick={onClick} className="group flex flex-col items-center gap-1 rounded-md px-3 py-1 text-white/85 transition-colors hover:text-white" aria-label="Scroll to the next section">
      <span className="font-grotesk text-[0.65rem] font-semibold tracking-[0.3em] uppercase">Scroll</span>
      <span className="flex flex-col items-center" aria-hidden>
        {[0, 1, 2].map((i) => (
          <motion.span
            key={i}
            className="-mt-2 block first:mt-0"
            animate={reduce ? undefined : { opacity: [0.4, 1, 0.4], y: [0, 3, 0] }}
            transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut", delay: i * 0.2 }}
          >
            <ChevronDown className="size-5" strokeWidth={2.25} />
          </motion.span>
        ))}
      </span>
    </button>
  );
}

/**
 * First screen, centred like an event poster over the campus film:
 *   the Kumaraguru | Microcosm logos (they start here and fly up into the top bar on scroll: HomeLogoDock),
 *   a small gold line (the team's tagline), the team's name very large and bold,
 *   the statement line, a "Join Us" button, and a small animated "Scroll" cue at the bottom.
 */
export function Hero() {
  // Background video: public/media/hero.mp4 (muted). Until it plays, and if it cannot, its first frame (hero-poster.jpg) shows.
  const [videoFailed, setVideoFailed] = useState(false);
  // As you scroll away, the film drifts down slowly and the text fades (it does not move, so the logos' start stays put).
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const bgY = useTransform(scrollYProgress, [0, 1], ["0%", "22%"]);
  const textOpacity = useTransform(scrollYProgress, [0, 0.6], [1, 0]);
  const rise = (delay: number) => ({ initial: { opacity: 0, y: 18 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.9, ease: easeOut, delay } });

  return (
    <section ref={ref} className="relative isolate flex min-h-[100svh] flex-col overflow-hidden bg-abyss text-white" aria-labelledby="hero-title">
      <motion.div className="absolute inset-0 -z-20" style={reduce ? undefined : { y: bgY }}>
        <motion.div className="absolute inset-0" initial={{ scale: 1.1, opacity: 0.6 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 2.4, ease: easeOut }}>
          <SafeImage src={images.heroPoster} alt="" loading="eager" fetchPriority="high" className="size-full object-cover" />
          {!videoFailed && (
            <video className="absolute inset-0 size-full object-cover motion-reduce:hidden" autoPlay muted loop playsInline preload="auto" poster={images.heroPoster} aria-hidden tabIndex={-1} onError={() => setVideoFailed(true)}>
              <source src="/media/hero.mp4" type="video/mp4" onError={() => setVideoFailed(true)} />
            </video>
          )}
        </motion.div>
      </motion.div>

      {/* Even, warm-dark shading so the centred text reads anywhere on the film, a little deeper at the edges. */}
      <div className="absolute inset-0 -z-10 bg-[#120d08]/45" />
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_center,transparent_35%,rgb(0_0_0/0.45)_100%)]" />

      <motion.div style={reduce ? undefined : { opacity: textOpacity }} className="edge-x flex flex-1 flex-col items-center justify-center pt-24 pb-24 text-center">
        {/* The logos start here; HomeLogoDock draws them over this space and flies them into the top bar. */}
        <div id={HERO_LOGO_SLOT_ID} aria-hidden className="h-[3.75rem] w-full sm:h-[4.5rem] lg:h-[5.25rem]" />

        <motion.p {...rise(0.2)} className="mt-5 font-grotesk text-xs font-semibold tracking-[0.26em] text-glow uppercase sm:mt-6 sm:text-sm">
          {site.tagline}
        </motion.p>

        <h1 id="hero-title" className="mt-3 font-display text-[clamp(2.5rem,6.6vw,6.75rem)] leading-[0.9] font-black tracking-[-0.02em] text-[#fdf6e9] uppercase [text-shadow:0_4px_30px_rgb(0_0_0/0.35)]">
          <span className="block overflow-hidden pb-[0.04em]">
            <motion.span className="block" initial={{ y: "105%" }} animate={{ y: 0 }} transition={{ duration: 1, ease: easeOut, delay: 0.3 }}>
              Tech and
            </motion.span>
          </span>{" "}
          <span className="block overflow-hidden pb-[0.06em]">
            <motion.span className="block" initial={{ y: "105%" }} animate={{ y: 0 }} transition={{ duration: 1, ease: easeOut, delay: 0.45 }}>
              Research Team
            </motion.span>
          </span>
        </h1>

        <motion.p {...rise(0.8)} className="mt-5 max-w-xl font-grotesk text-[clamp(0.98rem,1.25vw,1.2rem)] leading-snug text-white/90 sm:mt-6">
          Building the technology that sustainable communities need.
        </motion.p>

        <motion.div {...rise(0.95)} className="mt-8 sm:mt-9">
          <Link to="/get-involved" className={cn(button, "min-w-[11rem] border-[#e1f3e5] bg-[#bfe3c8] text-[#16301f] hover:bg-[#cdead4]")}>
            Join Us
          </Link>
        </motion.div>
      </motion.div>

      {/* Scroll cue, bottom centre: jumps to the next section */}
      <motion.div style={reduce ? undefined : { opacity: textOpacity }} className="absolute inset-x-0 bottom-6 flex justify-center sm:bottom-8">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.3, duration: 0.8 }}>
          <ScrollCue onClick={() => ref.current?.nextElementSibling?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" })} />
        </motion.div>
      </motion.div>
    </section>
  );
}
