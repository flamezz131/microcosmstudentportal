import { avp, mentors } from "@/data/mentors";
import { metrics } from "@/data/metrics";
import { editions, projects } from "@/data/projects";
import { students } from "@/data/students";
import type { Project, ProjectEdition, ProjectStatus } from "@/types";

/**
 * Figures for the "Tech and Research Team" overview on the home page: Amplified 1.0, Amplified 2.0 and Members.
 * Every number is COUNTED from data/projects.ts, data/students.ts and data/mentors.ts, so it stays right
 * when those change.
 */

export interface InsightFigure {
  value: string;
  label: string;
}

/** One square in the project map: a project, coloured by its status. */
export interface ProjectDot {
  slug: string;
  title: string;
  status: ProjectStatus;
  /** A second-phase project (Amplified 2.0) that carries on a 1.0 project. */
  phaseTwo: boolean;
}

export interface Person {
  name: string;
  initials: string;
  hue: number;
  photo?: string;
}

export interface InsightTab {
  id: "amplified-1" | "amplified-2" | "members";
  label: string;
  /** Large outlined text behind the visual ("1.0", "2.0", the member count). */
  watermark: string;
  /** The first figure is the total for the tab. */
  figures: InsightFigure[];
  intro: string;
  /** Members only: students outside the Amplified Track work on the projects too. */
  note?: { lead: string; text: string };
  /** Editions: every project, for the project map. */
  projectMap?: ProjectDot[];
  /** Members: the students, for the photo strip, and the short names of their departments. */
  people?: Person[];
  departments?: string[];
  cta: { to: string; label: string };
}

/** Short names for the departments, for the small chips on the Members tab. */
const shortDepartment: Record<string, string> = {
  "Computer Science and Engineering": "CSE",
  "Artificial Intelligence and Data Science": "AI & DS",
  "Information Technology": "IT",
  Biotechnology: "Biotech",
  "Electrical and Electronics Engineering": "EEE",
  "Electronics and Instrumentation Engineering": "EIE",
};

/**
 * Students outside the Amplified Track who work on the projects.
 * Set `count` when the team confirms the number; it is then shown as a figure on the Members tab.
 */
export const beyondTrack = {
  lead: "Beyond the Amplified Track:",
  text: "students outside the track work on these projects too, in the same project teams and with the same mentors.",
  count: null as number | null,
};

const inEdition = (e: ProjectEdition) => projects.filter((p) => p.edition === e);
const countStatus = (list: Project[], ...statuses: ProjectStatus[]) => list.filter((p) => statuses.includes(p.status)).length;
const intro = (e: ProjectEdition) => editions.find((x) => x.key === e)!.intro;

const one = inEdition("amplified-1");
const two = inEdition("amplified-2");
const carriedForward = two.filter((p) => p.continues).length;
const domains = metrics.find((m) => m.key === "domains")?.value ?? 0;
/**
 * Departments of students who work on the projects without being on the Amplified Track list
 * (the list in data/students.ts has none from these). Shown as chips and counted in "Departments".
 */
const otherDepartments = ["Civil", "ECE"];
const years = [...new Set(students.map((s) => s.year))].sort();
const mentorCount = mentors.length + (avp ? 1 : 0);
const toDots = (list: Project[]): ProjectDot[] => list.map((p) => ({ slug: p.slug, title: p.title, status: p.status, phaseTwo: Boolean(p.continues) }));
// Most common departments first.
const departmentNames = Object.entries(students.reduce<Record<string, number>>((acc, s) => ({ ...acc, [s.department]: (acc[s.department] ?? 0) + 1 }), {}))
  .sort((a, b) => b[1] - a[1])
  .map(([d]) => shortDepartment[d] ?? d)
  .concat(otherDepartments);
const departments = new Set(departmentNames).size;

export const teamInsights: InsightTab[] = [
  {
    id: "amplified-1",
    label: "Amplified 1.0",
    watermark: "1.0",
    projectMap: toDots(one),
    figures: [
      { value: String(one.length), label: "Projects" },
      { value: String(countStatus(one, "Launched", "Developed")), label: "Completed" },
      { value: String(countStatus(one, "Prototype Developed")), label: "Prototype" },
      { value: String(countStatus(one, "Ongoing")), label: "Ongoing" },
      { value: String(carriedForward), label: "Continued in 2.0" },
    ],
    intro: intro("amplified-1"),
    cta: { to: "/projects?category=amplified-1", label: "View Amplified 1.0 projects" },
  },
  {
    id: "amplified-2",
    label: "Amplified 2.0",
    watermark: "2.0",
    projectMap: toDots(two),
    figures: [
      { value: String(two.length), label: "Projects" },
      { value: String(countStatus(two, "Ongoing — Phase II", "Ongoing")), label: "In progress" },
      { value: String(two.length - carriedForward), label: "New projects" },
      { value: String(domains), label: "Domains" },
    ],
    intro: intro("amplified-2"),
    cta: { to: "/projects?category=amplified-2", label: "View Amplified 2.0 projects" },
  },
  {
    id: "members",
    label: "Members",
    watermark: String(students.length),
    people: students.map((s) => ({ name: s.name, initials: s.initials, hue: s.hue, photo: s.photo })),
    departments: departmentNames,
    figures: [
      { value: String(students.length), label: "Amplified Track students" },
      ...(beyondTrack.count !== null ? [{ value: `${beyondTrack.count}+`, label: "Students outside the track" }] : []),
      { value: String(mentorCount), label: "Mentors" },
      { value: String(departments), label: "Departments" },
      { value: String(years.length), label: "Years of study" },
    ],
    intro: `${years.map((y) => y.replace(" year", "")).join(" and ")} year students from across Kumaraguru's departments, guided by faculty and Microcosm mentors, turn the projects into working systems.`,
    note: { lead: beyondTrack.lead, text: beyondTrack.text },
    cta: { to: "/students", label: "Meet the students" },
  },
];
