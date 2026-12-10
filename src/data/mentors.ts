/**
 * Mentors shown on the home page.
 * Everything here is a PLACEHOLDER (isDemo: true): the team still has to supply the AVP's name,
 * title, photo and note, and the real mentor names. Replace the values and set isDemo: false.
 */
export interface Mentor {
  id: string;
  name: string;
  initials: string;
  role: string;
  /** Space for a few lines about this mentor: department, expertise, how they guide the team. */
  details: string;
  hue: number;
  isDemo: boolean;
}

export const avp = {
  name: "AVP name to be added",
  initials: "AVP",
  title: "AVP · Kumaraguru Institutions",
  about: [
    "Guides the Microcosm Tech and Research Team on behalf of Kumaraguru Institutions.",
    "Supports the team's research, projects and student development. A fuller profile will be added here.",
  ],
  note: "A short note from the AVP will appear here.",
  isDemo: true,
};

export const mentors: Mentor[] = [
  { id: "m1", name: "Mentor name", initials: "M1", role: "Faculty mentor", details: "Faculty mentor who guides the team's projects and research. A fuller profile will be added here.", hue: 205, isDemo: true },
  { id: "m2", name: "Mentor name", initials: "M2", role: "Faculty mentor", details: "Faculty mentor who reviews milestones and supports student teams. A fuller profile will be added here.", hue: 178, isDemo: true },
  { id: "m3", name: "Mentor name", initials: "M3", role: "Domain expert", details: "Domain expert who shares industry and field experience with the team. A fuller profile will be added here.", hue: 222, isDemo: true },
  { id: "m4", name: "Mentor name", initials: "M4", role: "Research mentor", details: "Research mentor who helps the team plan and carry out research. A fuller profile will be added here.", hue: 192, isDemo: true },
];
