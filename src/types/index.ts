/**
 * Data contracts shared by the UI and the service layer.
 *
 * These mirror what the FastAPI backend is expected to return later
 * (see docs in README "Backend integration"). Keeping them in one place means
 * swapping mock services for real API calls does not touch components.
 */

/** Marks content that is demonstration data rather than verified organizational information. */
export interface Provenance {
  /** true = illustrative placeholder; the UI shows a "Demo" label. */
  isDemo: boolean;
}

/** The kind of account, and the name of the portal it signs in to. Leading or mentoring a project is a role inside that project. */
export type Role = "student" | "mentor" | "admin";

/** The Amplified edition a project belongs to; the Projects page is divided by this. */
export type ProjectEdition = "amplified-1" | "amplified-2";

export type ProjectStatus = "Launched" | "Ongoing" | "Ongoing — Phase II" | "Prototype Developed" | "Developed" | "Planned";

export interface Project extends Provenance {
  slug: string;
  title: string;
  edition: ProjectEdition;
  summary: string;
  /** Longer overview for the detail page; omitted when the summary says it all. */
  description?: string;
  status: ProjectStatus;
  /** Cover photo. Optional: a project without one shows as a text card. */
  image?: string;
  imageAlt?: string;
  /** Shown in the home page's project panels. */
  featured?: boolean;
  /** CSS object-position for the cover image, to keep the subject (for example an animal's face) in frame. */
  imagePosition?: string;
  /** "contain" shows the whole image (for posters and logos with text) instead of cropping it to fill the frame. */
  imageFit?: "cover" | "contain";
  /** Colour behind a "contain" image, usually the image's own background, so the frame looks seamless. */
  imageBackdrop?: string;
  /** Collaborating institution, when there is one. */
  partner?: string;
  /** Institution the project was built for, when there is one. */
  developedFor?: string;
  /** Extra facts worth showing: launch, funding, parent initiative. */
  note?: string;
  /** Slug of the Amplified 1.0 project this one carries on (Phase II). */
  continues?: string;
  objectives: string[];
  focusAreas: string[];
  team: { role: string; count: number }[];
  milestones: { title: string; done: boolean }[];
}

export interface Student extends Provenance {
  id: string;
  name: string;
  initials: string;
  department: string;
  year: string;
  /** Photo path (public/images/students/...). Without one, the card shows initials. */
  photo?: string;
  /**
   * Where the face is in the photo, so the home cards can line every face up at the same level:
   * x, y = face centre as a fraction of the photo's width and height; size = face height as a fraction
   * of the photo's width; aspect = photo height / width. Measured from the image files.
   * zoomOut: the photo is a close-up; show it a little smaller so the face matches the other cards.
   */
  face?: { x: number; y: number; size: number; aspect: number; zoomOut?: boolean };
  /** Hue (0-360) for the initials placeholder. */
  hue: number;
  /** LinkedIn profile URL. Empty for now: the card shows the logo without a link until one is added. */
  linkedin?: string;
}

export type AchievementCategory =
  | "Hackathon"
  | "Competition"
  | "Conference"
  | "Research"
  | "Innovation Challenge"
  | "Student Leadership"
  | "Project Achievement"
  | "Organizational Milestone";

export interface Achievement extends Provenance {
  id: string;
  title: string;
  category: AchievementCategory;
  summary: string;
  /** ISO date (yyyy-mm-dd) or a free-text label when the exact date is not confirmed. */
  date: string;
  people: string;
  image?: string;
  imageAlt?: string;
  featured?: boolean;
}

export type EventType =
  "Hackathon" | "Conference" | "Workshop" | "Competition" | "Orientation";

export interface PortalEvent extends Provenance {
  id: string;
  title: string;
  type: EventType;
  /** ISO date yyyy-mm-dd, or null when not yet announced. */
  date: string | null;
  time?: string;
  venue: string;
  summary: string;
  eligibility: string;
  registration: "Open" | "Closed" | "Opening soon" | "Completed";
}

export interface Metric extends Provenance {
  key: string;
  label: string;
  value: number;
  suffix?: string;
  description: string;
}

export interface DemoSession {
  id: string;
  role: Role;
  email: string;
  name: string;
  /** true = practice sign-in (nothing checked by a server). false = signed in through the backend. */
  simulated: boolean;
  signedInAt: string;
}

export interface NavItem {
  label: string;
  to: string;
  description?: string;
}

export interface NavGroup {
  label: string;
  to: string;
  children?: NavItem[];
}
