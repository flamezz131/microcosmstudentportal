import { images } from "@/data/images";

/**
 * AVP and mentors shown on the home page.
 * VERIFIED (supplied by the team): the AVP's name, title, photo and LinkedIn profile, and the four
 * mentors' names, designations, photos and LinkedIn profiles.
 * DRAFT, to confirm with each person: the mentors' short notes (written from their designations only)
 * and the AVP's longer profile and note.
 */
export interface Mentor {
  id: string;
  name: string;
  /** Shown if the photo is missing or fails to load. */
  initials: string;
  role: string;
  /** A short note about how this person guides the team (shown on their card). */
  note: string;
  /** Public LinkedIn profile URL. */
  linkedin?: string;
  photo?: string;
  hue: number;
  isDemo: boolean;
}

export const avp = {
  name: "Saravanan Chandrasekaran",
  initials: "SC",
  title: "Assistant Vice President · Kumaraguru Institutions",
  photo: images.avp,
  linkedin: "https://www.linkedin.com/in/saravanan-chandrasekaran-9b9a7014/",
  about: [
    "Guides the Microcosm Tech and Research Team on behalf of Kumaraguru Institutions.",
    "Supports the team's research, projects and student development. A fuller profile will be added here.",
  ],
  note: "A short note from the AVP will appear here.",
  isDemo: false,
};

export const mentors: Mentor[] = [
  {
    id: "thanammal",
    name: "Thanammal S R",
    initials: "TS",
    role: "Dean · Animal Sciences and Applied Research",
    note: "Guides the team's work in animal sciences and applied research, connecting projects with research practice in the field.",
    linkedin: "https://www.linkedin.com/in/thanammal-srinivasan-raju-25977298/",
    photo: images.mentorThanammal,
    hue: 222,
    isDemo: false,
  },
  {
    id: "vishnu-narayan",
    name: "Vishnu Narayan M.N",
    initials: "VN",
    role: "Manager · Microcosm",
    note: "Manages Microcosm and guides the Tech and Research Team's projects, plans and partnerships.",
    linkedin: "https://www.linkedin.com/in/vishnu-narayan-m-n-b10030157/",
    photo: images.mentorVishnu,
    hue: 205,
    isDemo: false,
  },
  {
    id: "nethaji-subash",
    name: "Nethaji Subash M",
    initials: "NS",
    role: "Assistant Manager · Microcosm",
    note: "Supports the day-to-day running of Microcosm and helps teams coordinate projects, schedules and events.",
    linkedin: "https://www.linkedin.com/in/nethaji-subash-292368152/",
    photo: images.mentorNethaji,
    hue: 178,
    isDemo: false,
  },
  {
    id: "harshavarthan",
    name: "Harshavarthan V",
    initials: "HV",
    role: "Student Lead - Tech & Research Projects · Microcosm",
    note: "Leads the student project teams, coordinating day-to-day work and keeping projects on track with the mentors.",
    linkedin: "https://www.linkedin.com/in/harshavarthan-venkatesan-76737b290/",
    photo: images.mentorHarshavarthan,
    hue: 192,
    isDemo: false,
  },
];
