import type { Metric } from "@/types";

/**
 * Impact-at-a-glance figures (home page, below the hero). Projects is the large lead figure; the four
 * tiles beside it follow this order: students, mentors, domains, focus areas.
 * VERIFIED (supplied by the team): Projects (15+).
 * Domains (6) is counted from the project portfolio in data/projects.ts, grouping the projects' focus areas:
 *   AI & computer vision (elephant, dairy, waste classification), voice & conversational AI (Farmer AI,
 *   Institute AI, Wildlife AI), data science & analytics (dashboard, sugarcane, Manaparai, KIA),
 *   IoT & sensing (forest fire, classroom air quality), full-stack digital platforms (KSLI, Dairy Yatra,
 *   Samathur, circular economy) and biotechnology (fodder). Update it when projects change.
 * Still to confirm with the team (isDemo: true, no badge is shown on the page): students, mentors, focus areas.
 */
export const metrics: Metric[] = [
  { key: "projects", label: "Projects", value: 15, suffix: "+", description: "Across sustainability, livestock and livelihood", isDemo: false },
  { key: "students", label: "Students engaged", value: 40, suffix: "+", description: "Amplified Track members and project teams", isDemo: true },
  { key: "mentors", label: "Mentors", value: 10, suffix: "+", description: "Faculty, senior members and domain experts", isDemo: true },
  { key: "domains", label: "Domains", value: 6, description: "AI & computer vision, voice AI, data science, IoT, full-stack platforms and biotechnology", isDemo: false },
  { key: "focus-areas", label: "Focus areas", value: 4, description: "Campus, livestock, livelihood and research", isDemo: true },
];
