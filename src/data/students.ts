import type { Student } from "@/types";

/**
 * DEMONSTRATION student profiles. These people are fictional.
 * Avatars are generated initials, deliberately NOT crops of real team photos,
 * so no real person is ever paired with invented details.
 * Replace with consented, verified profiles from the backend.
 */
export const students: Student[] = [
  {
    id: "aarav-k",
    name: "Aarav K.",
    initials: "AK",
    department: "Computer Science & Engineering",
    year: "3rd year",
    role: "Data lead",
    highlights: ["Built the first prototype dashboard", "Hackathon finalist (demo)", "Mentors two junior members"],
    skills: ["Python", "Data analysis", "Visualization"],
    bio: "Interested in how environmental data can be communicated honestly, including its uncertainty.",
    hue: 205,
    isDemo: true,
  },
  {
    id: "diya-r",
    name: "Diya R.",
    initials: "DR",
    department: "Civil Engineering",
    year: "2nd year",
    role: "Field survey coordinator",
    highlights: ["Led the campus water baseline survey", "Presented at a student research forum (demo)"],
    skills: ["Field surveys", "Water systems", "Reporting"],
    bio: "Focused on practical, measurable improvements to how the campus uses water.",
    hue: 192,
    isDemo: true,
  },
  {
    id: "nithin-s",
    name: "Nithin S.",
    initials: "NS",
    department: "Electronics & Communication",
    year: "3rd year",
    role: "IoT developer",
    highlights: ["Designed a low-cost monitoring prototype", "Innovation challenge runner-up (demo)"],
    skills: ["Embedded systems", "IoT", "Sensors"],
    bio: "Builds simple, robust hardware that works in real field conditions.",
    hue: 222,
    isDemo: true,
  },
  {
    id: "meera-p",
    name: "Meera P.",
    initials: "MP",
    department: "Agricultural Engineering",
    year: "4th year",
    role: "Student lead",
    highlights: ["Coordinated partner mapping", "Student leadership recognition (demo)"],
    skills: ["Community engagement", "Research design", "Leadership"],
    bio: "Believes good livelihood work is designed with communities, not only for them.",
    hue: 212,
    isDemo: true,
  },
  {
    id: "karthik-v",
    name: "Karthik V.",
    initials: "KV",
    department: "Artificial Intelligence & Data Science",
    year: "3rd year",
    role: "Full-stack developer",
    highlights: ["Contributed to the platform's evaluation harness", "Conference poster (demo)"],
    skills: ["React", "FastAPI", "LLM evaluation"],
    bio: "Works on making AI tools trustworthy: cited answers, clear permissions, human review.",
    hue: 230,
    isDemo: true,
  },
  {
    id: "ananya-j",
    name: "Ananya J.",
    initials: "AJ",
    department: "Biotechnology",
    year: "2nd year",
    role: "Research associate",
    highlights: ["Designed the green-cover survey method", "Co-authored a research abstract (demo)"],
    skills: ["Ecology", "Field methods", "Scientific writing"],
    bio: "Curious about how campus green spaces shape microclimate and wellbeing.",
    hue: 198,
    isDemo: true,
  },
];

export function getStudent(id: string): Student | undefined {
  return students.find((s) => s.id === id);
}
