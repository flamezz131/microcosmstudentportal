import type { Metric } from "@/types";

/**
 * Impact-at-a-glance figures.
 * "Projects" (15+) and "Global research partner" (1) are VERIFIED (supplied by the team).
 * The others are ILLUSTRATIVE (isDemo: true): replace them and set isDemo: false once confirmed.
 */
export const metrics: Metric[] = [
  { key: "projects", label: "Projects", value: 15, suffix: "+", description: "Across sustainability, livestock and livelihood", isDemo: false },
  { key: "partner", label: "Global research partner", value: 1, description: "Lakshmi Mittal and Family South Asia Institute, Harvard University", isDemo: false },
  { key: "students", label: "Students engaged", value: 40, suffix: "+", description: "Amplified Track members and project teams", isDemo: true },
  { key: "mentors", label: "Mentors", value: 10, suffix: "+", description: "Faculty, senior members and domain experts", isDemo: true },
  { key: "initiatives", label: "Initiatives", value: 4, description: "Campus, livestock, livelihood and research", isDemo: true },
];
