import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";
import { useRef, useState } from "react";
import { SafeImage } from "@/components/common/SafeImage";
import { ArrowNudge, ButtonLink } from "@/components/ui/button";
import { images } from "@/data/images";
import { easeOut } from "@/lib/motion";

/**
 * First screen, laid out like the ProClime home page: a full-bleed photograph, a light line of
 * text over one large bold line, and two square buttons, all anchored bottom-left.
 */
export function Hero() {
  // Background video: put the file at public/videos/hero.mp4. If it is missing or cannot play, the photograph stays.
  const [videoFailed, setVideoFailed] = useState(false);
  // As you scroll away, the photo drifts down slowly and the text lifts and fades.
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });
  const bgY = useTransform(scrollYProgress, [0, 1], ["0%", "22%"]);
  const textY = useTransform(scrollYProgress, [0, 1], [0, -90]);
  const textOpacity = useTransform(scrollYProgress, [0, 0.7], [1, 0]);
  return (
    <section
      ref={ref}
      className="relative isolate flex min-h-[100svh] flex-col overflow-hidden bg-abyss text-white"
      aria-labelledby="hero-title"
    >
      <motion.div
        className="absolute inset-0 -z-20"
        style={reduce ? undefined : { y: bgY }}
      >
        <motion.div
          className="absolute inset-0"
          initial={{ scale: 1.14, opacity: 0.6 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 2.4, ease: easeOut }}
        >
          <SafeImage
            src={images.fieldResearch}
            alt=""
            loading="eager"
            fetchPriority="high"
            className="size-full object-cover object-right"
          />
          {!videoFailed && (
            <video
              className="absolute inset-0 size-full object-cover object-right motion-reduce:hidden"
              autoPlay
              muted
              loop
              playsInline
              preload="auto"
              poster={images.fieldResearch}
              aria-hidden
              tabIndex={-1}
              onError={() => setVideoFailed(true)}
            >
              <source
                src="/videos/hero.mp4"
                type="video/mp4"
                onError={() => setVideoFailed(true)}
              />
            </video>
          )}
        </motion.div>
      </motion.div>
      {/* Teal-green tint: darker at the bottom and on the left, where the text sits, so the photograph shows on the right */}
      <div className="absolute inset-0 -z-10 bg-[linear-gradient(to_top,color-mix(in_srgb,var(--color-abyss)_92%,transparent)_0%,color-mix(in_srgb,var(--color-abyss)_45%,transparent)_45%,color-mix(in_srgb,var(--color-navy)_18%,transparent)_100%)]" />
      <div className="absolute inset-0 -z-10 bg-[linear-gradient(to_right,color-mix(in_srgb,var(--color-abyss)_70%,transparent)_0%,transparent_65%)]" />

      <motion.div
        style={reduce ? undefined : { y: textY, opacity: textOpacity }}
        className="container-page flex flex-1 items-end pt-40 pb-14 lg:pb-16"
      >
        <div className="max-w-5xl">
          <h1 id="hero-title" className="tracking-[-0.01em]">
            <span className="block overflow-hidden pb-1">
              <motion.span
                initial={{ y: "110%" }}
                animate={{ y: 0 }}
                transition={{ duration: 0.9, ease: easeOut, delay: 0.2 }}
                className="block font-sans text-[clamp(1.4rem,2.7vw,2.4rem)] leading-tight font-light"
              >
                Building the technology that
              </motion.span>
            </span>{" "}
            <span className="mt-2 block overflow-hidden pb-2">
              <motion.span
                initial={{ y: "110%" }}
                animate={{ y: 0 }}
                transition={{ duration: 1, ease: easeOut, delay: 0.4 }}
                className="block text-[clamp(2.5rem,6.2vw,5.2rem)] leading-[1.08] font-semibold"
              >
                sustainable communities need.
              </motion.span>
            </span>
          </h1>
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.85, ease: easeOut }}
            className="mt-6 max-w-xl text-lg leading-relaxed font-light text-white/85"
          >
            Backed by research and mentorship, our team designs, tests and
            delivers solutions that create lasting value.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 1.05, ease: easeOut }}
            className="mt-9 flex flex-wrap gap-3"
          >
            <ButtonLink to="/projects" variant="light" size="lg">
              Explore Our Initiatives <ArrowNudge />
            </ButtonLink>
            <ButtonLink
              to="/amplified-tracks"
              variant="outline-light"
              size="lg"
            >
              Discover Amplified Tracks
            </ButtonLink>
          </motion.div>
        </div>
      </motion.div>
    </section>
  );
}
