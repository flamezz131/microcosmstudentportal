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

export type ProgramSlug =
  | "amplified-tracks"
  | "campus-sustainability"
  | "livestock"
  | "livelihood"
  | "research-innovation";

export type ProjectCategory =
  | "Campus Sustainability"
  | "Livestock"
  | "Livelihood"
  | "Environmental Intelligence"
  | "AI & Innovation";

export type ProjectStatus = "Active" | "Planning" | "Pilot" | "Completed";

export interface Program extends Provenance {
  slug: ProgramSlug;
  title: string;
  short: string;
  description: string;
  image: string;
  imageAlt: string;
  objectives: string[];
  activities: string[];
  tags: string[];
}

export interface Project extends Provenance {
  slug: string;
  title: string;
  category: ProjectCategory;
  summary: string;
  description: string;
  status: ProjectStatus;
  image: string;
  imageAlt: string;
  /** CSS object-position for the cover image, to keep the subject (for example an animal's face) in frame. */
  imagePosition?: string;
  /** Collaborating institution, when there is one. */
  partner?: string;
  objectives: string[];
  methods: string[];
  team: { role: string; count: number }[];
  milestones: { title: string; done: boolean }[];
  programSlug: ProgramSlug;
}

export interface Student extends Provenance {
  id: string;
  name: string;
  initials: string;
  department: string;
  year: string;
  track: string;
  project: string;
  projectSlug?: string;
  role: string;
  highlights: string[];
  skills: string[];
  bio: string;
  /** Hue (0-360) for the generated avatar; real photos replace this later. */
  hue: number;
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
