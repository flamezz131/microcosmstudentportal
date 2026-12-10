import { ImageReveal } from "@/components/animations/ImageReveal";
import { Reveal } from "@/components/animations/Reveal";
import { PillarCarousel } from "@/components/sections/home/PillarCarousel";
import { images } from "@/data/images";



/** Amplified Tracks: the flagship student development program, with its features moving along on their own. */
export function AmplifiedTracksSection() {
  return (
    <section aria-labelledby="amplified-title" className="relative overflow-hidden bg-navy py-24 text-white lg:py-32">
      <div className="container-page">
        <div className="grid items-end gap-12 lg:grid-cols-[1.1fr_0.9fr] lg:gap-20">
          <Reveal>
            <span className="eyebrow text-[#e3bb55]">
              Microcosm Amplified Tracks
            </span>
            <h2 id="amplified-title" className="mt-4 text-[clamp(2.2rem,4.6vw,3.9rem)] leading-[1.05] font-semibold tracking-[-0.01em]" style={{ fontFamily: "'Source Serif 4', Georgia, serif" }}>
              Amplifying Potential. <span className="text-[#e3bb55]">Inspiring Innovation.</span>
            </h2>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-white/72" style={{ fontFamily: "'IBM Plex Sans', ui-sans-serif, system-ui, sans-serif" }}>
              Amplified Tracks is how students grow at Microcosm: pick a domain, learn from domain experts and turn skills into real-world solutions, with
              mentors, milestones and real responsibility.
            </p>
          </Reveal>
          <ImageReveal src={images.studyGroup} alt="Students learning together (reference photo)" className="aspect-[16/11] rounded-card ring-1 ring-white/15" />
        </div>

        <Reveal className="mt-20">
          <PillarCarousel />
        </Reveal>
      </div>
    </section>
  );
}
