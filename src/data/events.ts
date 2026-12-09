import type { PortalEvent } from "@/types";

/**
 * Events. The recruitment orientation is VERIFIED from the Microcosm poster.
 * Upcoming events are DEMONSTRATION listings until real dates are confirmed.
 */
export const events: PortalEvent[] = [
  {
    id: "sustainability-hackathon-2027",
    title: "Sustainability Intelligence Hackathon",
    type: "Hackathon",
    date: "2027-02-06",
    time: "24 hours",
    venue: "Kumaraguru Institutions campus",
    summary: "Build data-driven solutions for campus energy, water and waste challenges in mixed student teams.",
    eligibility: "Open to student teams of 2–4",
    registration: "Opening soon",
    isDemo: true,
  },
  {
    id: "environmental-data-workshop",
    title: "Environmental Data Workshop",
    type: "Workshop",
    date: "2027-01-17",
    time: "10:00 AM – 1:00 PM",
    venue: "Venue to be confirmed",
    summary: "A hands-on introduction to collecting, cleaning and honestly presenting environmental data.",
    eligibility: "All students; no prior experience needed",
    registration: "Open",
    isDemo: true,
  },
  {
    id: "research-impact-forum",
    title: "Research & Impact Forum",
    type: "Conference",
    date: "2027-03-12",
    venue: "Venue to be confirmed",
    summary: "Student teams present research outcomes and project milestones to mentors and partners.",
    eligibility: "Amplified Tracks members",
    registration: "Opening soon",
    isDemo: true,
  },
  {
    id: "climate-tech-challenge",
    title: "Climate Tech Innovation Challenge",
    type: "Competition",
    date: "2027-04-02",
    venue: "Online + campus finals",
    summary: "Pitch a practical climate-tech idea; shortlisted teams receive mentoring before the finals.",
    eligibility: "Student teams of up to 5",
    registration: "Opening soon",
    isDemo: true,
  },
  {
    id: "tech-research-orientation-2026",
    title: "Tech & Research Team: Recruitment Orientation",
    type: "Orientation",
    date: "2026-10-12",
    time: "5:00 PM – 6:00 PM",
    venue: "CV Raman Hall",
    summary:
      "Orientation for students joining the Microcosm Tech & Research Team: pick a domain, learn from domain experts and turn skills into real-world solutions.",
    eligibility: "Students of Kumaraguru Institutions",
    registration: "Completed",
    isDemo: false,
  },
];
