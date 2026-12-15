import { images } from "@/data/images";

/**
 * Photos for the Tech and Research Team collage on the home page (photos only; no captions are shown).
 * Add a photo: put the resized file (about 1600 px wide) in public/images/, add its path to the registry
 * in data/images.ts, then add an entry here with its proportions and its place in the collage.
 *
 * `collage` places the photo on large screens, as percentages of the collage area (which is 2.1 times as
 * wide as it is tall): `left`, `top` and `width`, plus a small tilt in degrees. Photos may overlap a little.
 * On phones the photos are shown as a simple two-column grid instead.
 * The team photo (images.team) appears only here on the home page.
 */
export interface GalleryPhoto {
  src: string;
  alt: string;
  /** Short name of the photo, read out by screen readers (no caption is shown on the page). */
  title: string;
  /** Width divided by height, so the frame matches the photo and nothing is cropped. */
  aspect: number;
  collage: { left: number; top: number; width: number; rotate: number };
}

const R3x2 = 1600 / 1067;
const R16x9 = 1600 / 900;

export const teamGallery: GalleryPhoto[] = [
  {
    src: images.galleryMentors,
    alt: "The Microcosm Tech and Research Team with their mentors outside Dr. N. Mahalingam Vigyan Bhavan",
    title: "The team with mentors",
    aspect: R3x2,
    collage: { left: 3, top: 5, width: 30, rotate: -4 },
  },
  {
    src: images.galleryLaunchGroup,
    alt: "The team with guests at the launch of the Sustainability Intelligence Dashboard",
    title: "Dashboard launch",
    aspect: R3x2,
    collage: { left: 35, top: 0, width: 29, rotate: 3 },
  },
  {
    src: images.galleryResearchSession,
    alt: "Team members around a meeting table reviewing elephant footage on a screen",
    title: "Research session",
    aspect: R16x9,
    collage: { left: 66, top: 8, width: 31, rotate: -2.5 },
  },
  {
    src: images.team,
    alt: "The Microcosm team outside Dr. N. Mahalingam Vigyan Bhavan",
    title: "The team",
    aspect: R3x2,
    collage: { left: 66, top: 52, width: 29, rotate: 4 },
  },
  {
    src: images.galleryStall,
    alt: "Team members at the Microcosm stall",
    title: "At the Microcosm stall",
    aspect: R16x9,
    collage: { left: 5, top: 54, width: 30, rotate: 3 },
  },
  {
    src: images.galleryReportRelease,
    alt: "Guests holding copies of the report at the Sustainability Intelligence Dashboard launch",
    title: "Report release",
    aspect: R3x2,
    collage: { left: 36, top: 50, width: 28, rotate: -3 },
  },
];
