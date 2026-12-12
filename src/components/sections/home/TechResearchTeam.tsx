import { Reveal } from "@/components/animations/Reveal";
import { SplitText } from "@/components/animations/SplitText";
import { PillarCarousel } from "@/components/sections/home/PillarCarousel";
import { TeamCarousel } from "@/components/sections/home/TeamCarousel";
import { teamGallery } from "@/data/gallery";

/**
 * "Tech and Research Team": the title, a photo carousel of the team that runs from the page edge
 * out past the right of the screen, then the Amplified Track features as a full-width moving strip
 * (outside the page container, so it spans edge to edge).
 */
export function TechResearchTeam() {
  return (
    <section id="tech-research" aria-labelledby="tech-title" className="overflow-hidden bg-cloud py-12 lg:py-16">
      <div className="container-page">
        <h2 id="tech-title" className="text-center text-[clamp(2rem,4vw,3rem)] leading-tight font-bold tracking-[-0.01em] text-ink">
          <SplitText text="Tech and Research Team" />
        </h2>
      </div>

      <Reveal className="mt-8 lg:mt-10">
        <TeamCarousel photos={teamGallery} label="Tech and Research Team photos" />
      </Reveal>

      <div className="mt-12 lg:mt-14">
        <div className="container-page">
          <p className="text-xs font-semibold tracking-[0.16em] text-clay uppercase">Amplified Track features</p>
        </div>
        <Reveal className="mt-4">
          <PillarCarousel />
        </Reveal>
      </div>
    </section>
  );
}
