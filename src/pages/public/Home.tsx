import { TechResearchTeam } from "@/components/sections/home/TechResearchTeam";
import { FeaturedProjects } from "@/components/sections/home/FeaturedProjects";
import { FinalCTA } from "@/components/sections/home/FinalCTA";
import { MentorsSection } from "@/components/sections/home/MentorsSection";
import { FeaturedStudents } from "@/components/sections/home/FeaturedStudents";
import { Hero } from "@/components/sections/home/Hero";
import { ImpactGlance } from "@/components/sections/home/ImpactGlance";
import { PartnersSection } from "@/components/sections/home/PartnersSection";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";

/** Landing page: the eleven sections from the brief, in order (footer comes from the layout). */
export default function Home() {
  useDocumentTitle();
  return (
    <>
      <Hero />
      <ImpactGlance />
      <PartnersSection />
      <MentorsSection />
      <FeaturedProjects />
      <TechResearchTeam />
      <FeaturedStudents />
      <FinalCTA />
    </>
  );
}
