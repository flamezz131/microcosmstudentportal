import { BookOpenCheck, CalendarCheck2, Code2, Compass, Crown, FolderKanban, HeartHandshake, Trophy } from "lucide-react";

/** The eight elements of the Amplified Tracks program (shown on the home page and the Amplified Tracks page). */
export const trackPillars = [
  { icon: Compass, title: "Program overview", text: "A structured, mentored development journey inside real projects." },
  { icon: BookOpenCheck, title: "Student responsibilities", text: "Clear ownership of tasks, deliverables and documentation." },
  { icon: HeartHandshake, title: "Mentorship", text: "Guidance from faculty, senior members and domain experts." },
  { icon: Code2, title: "Technical learning", text: "AI, computer vision, IoT, data science and full-stack skills." },
  { icon: FolderKanban, title: "Project involvement", text: "Contribute to live projects such as Dairy CV and the Sustainability Dashboard." },
  { icon: Crown, title: "Leadership", text: "Lead teams, coordinate partners and present to stakeholders." },
  { icon: CalendarCheck2, title: "Monthly milestones", text: "Monthly plans, weekly milestones and daily tasks keep work on track." },
  { icon: Trophy, title: "Achievements", text: "Evidence-backed portfolios: research, launches and recognition." },
];

/** Development journey stages (Amplified Tracks page). */
export const trackJourney = [
  { title: "Discover your domain", text: "Attend the orientation and choose a domain that fits your interests." },
  { title: "Learn with a mentor", text: "Get paired with mentors and senior members who guide your first steps." },
  { title: "Contribute to live work", text: "Join an active project team and take ownership of real tasks." },
  { title: "Complete monthly milestones", text: "Plan monthly, deliver weekly milestones and record evidence." },
  { title: "Lead and coordinate", text: "Step up as a student lead: coordinate tasks, people and partners." },
  { title: "Showcase verified growth", text: "Build a portfolio of approved work, research and recognition." },
];
