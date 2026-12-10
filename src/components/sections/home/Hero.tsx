import { motion } from "motion/react";
import { useState } from "react";
import { ArrowDown } from "lucide-react";
import { SafeImage } from "@/components/common/SafeImage";
import { ArrowNudge, ButtonLink } from "@/components/ui/button";
import { images } from "@/data/images";
import { site } from "@/data/site";
import { easeOut } from "@/lib/motion";

/**
 * First screen, laid out like the ProClime home page: a full-bleed photograph, a light line of
 * text over one large bold line, and two square buttons, all anchored bottom-left.
 */
export function Hero() {
  // Background video: put the file at public/videos/hero.mp4. If it is missing or cannot play, the photograph stays.
  const [videoFailed, setVideoFailed] = useState(false);
  return (
    <section className="relative isolate flex min-h-[100svh] flex-col overflow-hidden bg-abyss text-white" aria-labelledby="hero-title">
      <div className="absolute inset-0 -z-20">
        <SafeImage src={images.fieldResearch} alt="" loading="eager" fetchPriority="high" className="size-full object-cover object-right" />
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
            <source src="/videos/hero.mp4" type="video/mp4" onError={() => setVideoFailed(true)} />
          </video>
        )}
      </div>
      {/* Teal-green tint: darker at the bottom and on the left, where the text sits, so the photograph shows on the right */}
      <div className="absolute inset-0 -z-10 bg-[linear-gradient(to_top,color-mix(in_srgb,var(--color-abyss)_92%,transparent)_0%,color-mix(in_srgb,var(--color-abyss)_45%,transparent)_45%,color-mix(in_srgb,var(--color-navy)_18%,transparent)_100%)]" />
      <div className="absolute inset-0 -z-10 bg-[linear-gradient(to_right,color-mix(in_srgb,var(--color-abyss)_70%,transparent)_0%,transparent_65%)]" />

      <div className="container-page flex flex-1 items-end pt-40 pb-14 lg:pb-16">
        <div className="max-w-5xl">
          <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: easeOut, delay: 0.15 }} id="hero-title" className="tracking-[-0.01em]">
            <span className="block font-sans text-[clamp(1.4rem,2.7vw,2.4rem)] leading-tight font-light">Building the technology that</span>{" "}
            <span className="mt-2 block text-[clamp(2.5rem,6.2vw,5.2rem)] leading-[1.08] font-semibold">sustainable communities need.</span>
          </motion.h1>
          <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.45, ease: easeOut }} className="mt-6 max-w-xl text-lg leading-relaxed font-light text-white/85">
            Backed by research and mentorship, our team designs, tests and delivers solutions that create lasting value.
          </motion.p>
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.6, ease: easeOut }} className="mt-9 flex flex-wrap gap-3">
            <ButtonLink to="/projects" variant="light" size="lg">
              Explore Our Initiatives <ArrowNudge />
            </ButtonLink>
            <ButtonLink to="/amplified-tracks" variant="outline-light" size="lg">
              Discover Amplified Tracks
            </ButtonLink>
          </motion.div>
        </div>
      </div>

      {/* Partner strip */}
      <div className="border-t border-white/15 bg-abyss/70">
        <div className="container-page flex flex-col gap-4 py-5 md:flex-row md:items-center md:justify-between">
          <ul className="flex flex-wrap items-center gap-x-8 gap-y-2 text-sm text-white/70">
            <li className="font-medium text-white">{site.organization}</li>
            <li>{site.institution}</li>
            {site.partners.map((p) => (
              <li key={p}>{p}</li>
            ))}
            <li>Lakshmi Mittal and Family South Asia Institute, Harvard University</li>
          </ul>
          <a href="#impact" className="inline-flex items-center gap-2 text-xs font-medium tracking-wider text-white/70 uppercase transition-colors hover:text-white">
            Scroll to explore <ArrowDown className="size-3.5" aria-hidden />
          </a>
        </div>
      </div>
    </section>
  );
}
