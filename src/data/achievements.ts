import { images } from "@/data/images";
import type { Achievement } from "@/types";

/**
 * Achievements and recognition. VERIFIED: supplied by the team (December 2026).
 * Exact dates were not supplied, so entries show a label instead of a date.
 */
export const achievements: Achievement[] = [
  {
    id: "dashboard-launch",
    title: "Launch of the Sustainability Intelligence Dashboard",
    category: "Organizational Milestone",
    summary:
      "The team built and launched a centralized dashboard showcasing campus sustainability, unveiled at Kumaraguru Institutions with the Kumaraguru School of Innovation before invited guests and mentors.",
    date: "Launch event",
    people: "Microcosm team",
    image: images.launchCrowd,
    imageAlt: "Students and guests at the launch of the Sustainability Intelligence Dashboard",
    featured: true,
    isDemo: false,
  },
  {
    id: "harvard-elephant-cv",
    title: "Elephant conservation research with Harvard's Lakshmi Mittal and Family South Asia Institute",
    category: "Research",
    summary: "Computer vision for elephant conservation and human–elephant conflict mitigation, in collaboration with the Lakshmi Mittal and Family South Asia Institute, Harvard University.",
    date: "Research collaboration",
    people: "Microcosm research team",
    // Different photo from the Elephant Conservation project card, so the home page does not repeat it.
    image: images.audience,
    imageAlt: "Audience at a research presentation (reference photo)",
    isDemo: false,
  },
  {
    id: "amplified-track",
    title: "Microcosm Amplified Track",
    category: "Student Leadership",
    summary: "The team grew through the Microcosm Amplified Track: mentored, hands-on work on real sustainability projects with clear responsibilities and milestones.",
    date: "Amplified Track",
    people: "Microcosm student team",
    image: images.coding,
    imageAlt: "Students coding together (reference photo)",
    isDemo: false,
  },
  {
    id: "dairy-cv",
    title: "Dairy CV",
    category: "Project Achievement",
    summary: "Computer vision applied to dairy livestock care and monitoring, linking technology with farmer livelihoods.",
    date: "Project",
    people: "Microcosm team",
    // No photo: the Dairy CV project card already shows one on the same pages.
    isDemo: false,
  },
  {
    id: "fifteen-plus-projects",
    title: "15+ projects across sustainability and livelihood",
    category: "Project Achievement",
    summary: "From campus sustainability to livestock and livelihood, the team has worked on 15+ projects that connect technology with real-world impact.",
    date: "Portfolio",
    people: "Microcosm team",
    isDemo: false,
  },
];

/** Short impact stories (demonstration copy until the team supplies real quotes). */
export const impactStories = [
  {
    title: "One view of the campus",
    quote: "Once the numbers were on one page, the conversation about campus sustainability changed.",
    by: "Sustainability Dashboard team (demo story)",
  },
  {
    title: "Technology that protects people and elephants",
    quote: "Early detection gives communities time to respond, and that changes outcomes for both sides.",
    by: "Elephant conservation CV team (demo story)",
  },
  {
    title: "Learning to build for the field",
    quote: "A model that works on a laptop is not the same as one that works in a cattle shed.",
    by: "Dairy CV team (demo story)",
  },
] as const;
