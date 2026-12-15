import { Reveal } from "@/components/animations/Reveal";
import { SplitText } from "@/components/animations/SplitText";
import { AmplifiedFeatures } from "@/components/sections/home/AmplifiedFeatures";
import { PhotoCollage } from "@/components/sections/home/PhotoCollage";
import { TeamInsights } from "@/components/sections/home/TeamInsights";
import { teamGallery } from "@/data/gallery";

/**
 * "Tech and Research Team": the title, the at-a-glance tabs (Amplified 1.0, Amplified 2.0, Members),
 * a photo collage of the team (hover a photo to bring it forward), then the Amplified Track features as a numbered list that animates on scroll.
 */
export function TechResearchTeam() {
  return (
    <section id="tech-research" aria-labelledby="tech-title" className="overflow-x-clip bg-cloud py-12 lg:py-16">
      <div className="container-page">
        <h2 id="tech-title" className="text-center text-[clamp(2rem,4vw,3rem)] leading-tight font-bold tracking-[-0.01em] text-ink">
          <SplitText text="Tech and Research Team" />
        </h2>
      </div>

      {/* At a glance: Amplified 1.0, Amplified 2.0 and Members */}
      <Reveal className="container-page mt-8 lg:mt-10">
        <TeamInsights />
      </Reveal>

      <div className="container-page mt-12 lg:mt-14">
        <PhotoCollage photos={teamGallery} label="Tech and Research Team photos" />
      </div>

      {/* Amplified Track features: a numbered bulletin that animates as it scrolls */}
      <div className="mt-16 lg:mt-24">
        <AmplifiedFeatures />
      </div>
    </section>
  );
}
