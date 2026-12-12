import { images } from "@/data/images";

/**
 * AVP and mentors shown on the home page.
 * VERIFIED (supplied by the team): the AVP's name, title and photo, and the four mentors'
 * names, designations and photos.
 * Still PLACEHOLDER: the AVP's longer profile and note.
 */
export interface Mentor {
  id: string;
  name: string;
  /** Shown if the photo is missing or fails to load. */
  initials: string;
  role: string;
  photo?: string;
  hue: number;
  isDemo: boolean;
}

export const avp = {
  name: "Saravanan Chandrasekaran",
  initials: "SC",
  title: "Assistant Vice President · Kumaraguru Institutions",
  photo: images.avp,
  about: [
    "Guides the Microcosm Tech and Research Team on behalf of Kumaraguru Institutions.",
    "Supports the team's research, projects and student development. A fuller profile will be added here.",
  ],
  note: "A short note from the AVP will appear here.",
  isDemo: false,
};

export const mentors: Mentor[] = [
  { id: "thanammal", name: "Thanammal S R", initials: "TS", role: "Dean · Animal Sciences and Applied Research", photo: images.mentorThanammal, hue: 222, isDemo: false },
  { id: "vishnu-narayan", name: "Vishnu Narayan M.N", initials: "VN", role: "Manager · Microcosm", photo: images.mentorVishnu, hue: 205, isDemo: false },
  { id: "nethaji-subash", name: "Nethaji Subash M", initials: "NS", role: "Assistant Manager · Microcosm", photo: images.mentorNethaji, hue: 178, isDemo: false },
  { id: "harshavarthan", name: "Harshavarthan V", initials: "HV", role: "Student Lead - Tech & Research Projects · Microcosm", photo: images.mentorHarshavarthan, hue: 192, isDemo: false },
];
