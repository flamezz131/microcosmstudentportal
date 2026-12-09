import { Building2, GraduationCap, Users } from "lucide-react";

/** Participation journey and audience pathways (home page and Get Involved page). */
export const journeySteps = [
  "Discover the organization",
  "Explore initiatives",
  "Join a program",
  "Connect with mentors",
  "Work on projects",
  "Complete milestones",
  "Showcase achievements",
  "Create measurable impact",
];

export const audiences = [
  { icon: GraduationCap, title: "Students", text: "Join an Amplified Track, pick a domain and grow through real, mentored project work.", cta: "Join as a student", to: "/get-involved#students" },
  { icon: Users, title: "Mentors", text: "Share your expertise, guide student teams and help projects deliver measurable outcomes.", cta: "Become a mentor", to: "/get-involved#mentors" },
  { icon: Building2, title: "Organizational Partners", text: "Collaborate on research, field projects and programs, as international partners already do.", cta: "Partner with us", to: "/get-involved#partners" },
];
