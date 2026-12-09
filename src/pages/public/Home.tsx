import { AboutSection } from "@/components/sections/home/AboutSection";
import { AchievementsSection } from "@/components/sections/home/AchievementsSection";
import { AmplifiedTracksSection } from "@/components/sections/home/AmplifiedTracksSection";
import { CorePrograms } from "@/components/sections/home/CorePrograms";
import { EventsSection } from "@/components/sections/home/EventsSection";
import { FeaturedProjects } from "@/components/sections/home/FeaturedProjects";
import { FinalCTA } from "@/components/sections/home/FinalCTA";
import { GetInvolvedSection } from "@/components/sections/home/GetInvolvedSection";
import { Hero } from "@/components/sections/home/Hero";
import { ImpactGlance } from "@/components/sections/home/ImpactGlance";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";

/** Landing page: the eleven sections from the brief, in order (footer comes from the layout). */
export default function Home() {
  useDocumentTitle();
  return (
    <>
      <Hero />
      <ImpactGlance />
      <AboutSection />
      <CorePrograms />
      <AmplifiedTracksSection />
      <AchievementsSection />
      <FeaturedProjects />
      <EventsSection />
      <GetInvolvedSection />
      <FinalCTA />
    </>
  );
}
