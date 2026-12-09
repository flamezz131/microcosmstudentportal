import { images } from "@/data/images";
import type { Program } from "@/types";

/** Program descriptions are editable demonstration copy (isDemo) until the organization approves final text. */
export const programs: Program[] = [
  {
    slug: "campus-sustainability",
    title: "Campus Sustainability",
    short: "From resource baselines to measurable campus action.",
    description:
      "Students and mentors study how the campus uses energy, water and materials, build reliable baselines, and design interventions whose effect can be measured rather than assumed.",
    image: images.solarPanels,
    imageAlt: "Solar panels under a blue sky",
    objectives: [
      "Establish documented baselines for energy, water and waste",
      "Turn monitoring data into practical improvement proposals",
      "Make progress visible to the campus community",
    ],
    activities: ["Resource audits and field surveys", "Sensor and metering pilots", "Waste segregation studies", "Green-cover mapping"],
    tags: ["Energy", "Water", "Waste", "Carbon"],
    isDemo: true,
  },
  {
    slug: "livestock",
    title: "Livestock Initiatives",
    short: "Responsible care, welfare documentation and monitoring.",
    description:
      "Technology-assisted livestock care: welfare documentation, health observation and monitoring approaches developed with veterinary guidance and community partners.",
    image: images.cattle,
    imageAlt: "Cattle grazing in an open field",
    objectives: [
      "Improve welfare documentation and observation routines",
      "Pilot low-cost monitoring approaches",
      "Share practical knowledge with caretakers and farmers",
    ],
    activities: ["Welfare observation protocols", "Health and feed record keeping", "IoT monitoring pilots", "Caretaker workshops"],
    tags: ["Welfare", "Monitoring", "Field research"],
    isDemo: true,
  },
  {
    slug: "livelihood",
    title: "Livelihood Projects",
    short: "Community-centred work with farmers and rural partners.",
    description:
      "Student teams work alongside rural partners to understand livelihood challenges and co-design solutions in agriculture, resource use and income resilience.",
    image: images.crops,
    imageAlt: "Rows of young crops in a field",
    objectives: [
      "Understand community needs through field engagement",
      "Co-design practical, low-cost interventions",
      "Document outcomes with partners, not just for them",
    ],
    activities: ["Partner mapping and field visits", "Farmer interviews and needs studies", "Pilot interventions", "Impact documentation"],
    tags: ["Agriculture", "Community", "Resilience"],
    isDemo: true,
  },
  {
    slug: "research-innovation",
    title: "Research and Innovation",
    short: "Mentored pathways from idea to applied research.",
    description:
      "Applied research and student innovation across climate tech, environmental data, AI and embedded systems, from first prototype to publication or deployment.",
    image: images.lab,
    imageAlt: "Engineer working in a technology lab",
    objectives: [
      "Support student-led research from question to publication",
      "Build decision-support tools on sound environmental data",
      "Prepare teams for hackathons, competitions and conferences",
    ],
    activities: ["Research mentoring and paper writing", "AI and data prototypes", "IoT and embedded builds", "Competition preparation"],
    tags: ["AI", "Data", "IoT", "Publications"],
    isDemo: true,
  },
];

export function getProgram(slug: string): Program | undefined {
  return programs.find((p) => p.slug === slug);
}
