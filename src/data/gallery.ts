import { images } from "@/data/images";

/**
 * Photos for the Tech and Research Team carousel on the home page (photos only; no captions are shown).
 * Add a photo: put the resized file (about 1600 px wide) in public/images/, add its path to the registry
 * in data/images.ts, then add an entry here. The carousel shows them in this order and switches by itself.
 */
export interface GalleryPhoto {
  src: string;
  alt: string;
  /** Short name of the photo, read out by screen readers (no caption is shown on the page). */
  title: string;
  /** CSS object-position, to keep the subject in frame. */
  position?: string;
}

export const teamGallery: GalleryPhoto[] = [
  {
    src: images.galleryMentors,
    alt: "The Microcosm Tech and Research Team with their mentors outside Dr. N. Mahalingam Vigyan Bhavan",
    title: "The team with mentors",
  },
  {
    src: images.galleryLaunchGroup,
    alt: "The team with guests at the launch of the Sustainability Intelligence Dashboard",
    title: "Dashboard launch",
  },
  {
    src: images.galleryReportRelease,
    alt: "Guests holding copies of the report at the Sustainability Intelligence Dashboard launch",
    title: "Report release",
  },
  {
    src: images.galleryResearchSession,
    alt: "Team members around a meeting table reviewing elephant footage on a screen",
    title: "Research session",
  },
  {
    src: images.galleryStall,
    alt: "Team members at the Microcosm stall",
    title: "At the Microcosm stall",
  },
];
