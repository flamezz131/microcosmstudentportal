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
    "Write about the AVP here: their role at Kumaraguru Institutions, their background and experience.",
    "Add a second paragraph here: how they guide and support the Microcosm Tech and Research Team, and what they hope the team achieves.",
  ],
  note: "A short note from the AVP on why this work matters, and where the team should go next, will appear here.",
  isDemo: true,
};

export const mentors: Mentor[] = [
  { id: "m1", name: "Mentor name", initials: "M1", role: "Faculty mentor", details: "Write the mentor's department, area of expertise and how they guide the team.", hue: 205, isDemo: true },
  { id: "m2", name: "Mentor name", initials: "M2", role: "Faculty mentor", details: "Write the mentor's department, area of expertise and how they guide the team.", hue: 178, isDemo: true },
  { id: "m3", name: "Mentor name", initials: "M3", role: "Domain expert", details: "Write the mentor's organisation, area of expertise and how they guide the team.", hue: 222, isDemo: true },
  { id: "m4", name: "Mentor name", initials: "M4", role: "Research mentor", details: "Write the mentor's research area, institution and how they guide the team.", hue: 192, isDemo: true },
];
