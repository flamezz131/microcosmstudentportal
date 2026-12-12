import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { SafeImage } from "@/components/common/SafeImage";
import { images } from "@/data/images";
import { easeOut } from "@/lib/motion";
import { cn } from "@/lib/utils";

/** Large rounded pill used for both hero buttons. */
const pill = "inline-flex h-12 items-center justify-center rounded-full px-7 font-grotesk text-[0.95rem] font-semibold tracking-[-0.01em] transition-[background-color,transform] duration-300 hover:-translate-y-0.5 sm:min-w-[13rem]";

/**
 * First screen: the campus film full-bleed. Bottom-left, on the top bar's edge (.edge-x): a large
 * regular-weight grotesque headline that ends in an italic serif phrase, a short subtitle, and two
 * wide pill buttons (charcoal and cream).
 */
export function Hero() {
  // Background video: public/media/hero.mp4 (muted, no audio track). If it is missing or cannot play, the photograph stays.
  const [videoFailed, setVideoFailed] = useState(false);
  // As you scroll away, the film drifts down slowly and the text lifts and fades.
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const bgY = useTransform(scrollYProgress, [0, 1], ["0%", "22%"]);
  const textY = useTransform(scrollYProgress, [0, 1], [0, -90]);
  const textOpacity = useTransform(scrollYProgress, [0, 0.7], [1, 0]);
  const rise = (delay: number) => ({ initial: { opacity: 0, y: 16 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.9, ease: easeOut, delay } });

  return (
    <section ref={ref} className="relative isolate flex min-h-[100svh] flex-col overflow-hidden bg-abyss text-white" aria-labelledby="hero-title">
      <motion.div className="absolute inset-0 -z-20" style={reduce ? undefined : { y: bgY }}>
        <motion.div className="absolute inset-0" initial={{ scale: 1.1, opacity: 0.6 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 2.4, ease: easeOut }}>
          <SafeImage src={images.fieldResearch} alt="" loading="eager" fetchPriority="high" className="size-full object-cover object-right" />
          {!videoFailed && (
            <video className="absolute inset-0 size-full object-cover object-right motion-reduce:hidden" autoPlay muted loop playsInline preload="auto" poster={images.fieldResearch} aria-hidden tabIndex={-1} onError={() => setVideoFailed(true)}>
              <source src="/media/hero.mp4" type="video/mp4" onError={() => setVideoFailed(true)} />
            </video>
          )}
        </motion.div>
      </motion.div>

      {/* Even, neutral shading so white text reads anywhere on the film, a little deeper on the left. */}
      <div className="absolute inset-0 -z-10 bg-black/30" />
      <div className="absolute inset-0 -z-10 bg-[linear-gradient(to_right,rgb(0_0_0/0.38)_0%,transparent_55%)]" />
      <div className="absolute inset-0 -z-10 bg-[linear-gradient(to_bottom,rgb(0_0_0/0.3)_0%,transparent_18%,transparent_45%,rgb(0_0_0/0.5)_100%)]" />

      <motion.div style={reduce ? undefined : { y: textY, opacity: textOpacity }} className="edge-x flex flex-1 flex-col justify-end pt-28 pb-12 lg:pb-16">
        <h1 id="hero-title" className="font-grotesk text-[clamp(2.6rem,5.4vw,6rem)] leading-[1.02] font-normal tracking-[-0.035em]">
          <span className="block overflow-hidden pb-[0.06em]">
            <motion.span className="block" initial={{ y: "110%" }} animate={{ y: 0 }} transition={{ duration: 1, ease: easeOut, delay: 0.25 }}>
              Building the technology that
            </motion.span>
          </span>{" "}
          <span className="block overflow-hidden pb-[0.14em]">
            <motion.span className="block" initial={{ y: "110%" }} animate={{ y: 0 }} transition={{ duration: 1, ease: easeOut, delay: 0.4 }}>
              sustainable <em className="font-serif text-[1.06em] font-normal tracking-[-0.01em] italic">communities need.</em>
            </motion.span>
          </span>
        </h1>

        <motion.p {...rise(0.75)} className="mt-5 max-w-2xl font-grotesk text-[clamp(1rem,1.35vw,1.3rem)] leading-snug text-white/90">
          Backed by research and mentorship, our team designs, tests and delivers solutions that create lasting value.
        </motion.p>

        {/* Two pills: deep earthy brown for the main action, warm cream for the second. */}
        <motion.div {...rise(0.9)} className="mt-7 flex flex-col gap-3 sm:flex-row sm:gap-4">
          <Link to="/projects" className={cn(pill, "bg-[#3b2a1e]/95 text-white hover:bg-[#4b3627]")}>
            Explore Our Initiatives
          </Link>
          <Link to="/get-involved" className={cn(pill, "bg-[#eee8dd] text-[#1f1f1f] hover:bg-white")}>
            Join Us
          </Link>
        </motion.div>
      </motion.div>
    </section>
  );
}
