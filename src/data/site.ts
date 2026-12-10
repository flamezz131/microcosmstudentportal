import type { NavGroup } from "@/types";

/**
 * Organization identity and navigation. Edit here, not in components.
 * Facts marked VERIFIED come from organization material supplied with the project
 * (launch-event photographs and the Tech & Research Team recruitment poster).
 */
export const site = {
  name: "Kumaraguru Microcosm Tech and Research Team Smart Portal",
  tagline: "Research · Learning · Action",
  // VERIFIED: shown on the launch-event banner and recruitment poster.
  organization: "Microcosm",
  organizationMotto: "The Co-existing Architecture",
  institution: "Kumaraguru Institutions",
  partners: ["Kumaraguru School of Innovation"],
  // Placeholders until official contact details are confirmed.
  contact: {
    general: "Email to be confirmed",
    students: "Email to be confirmed",
    partnerships: "Email to be confirmed",
    phone: "Phone to be confirmed",
    address: "Kumaraguru College of Technology, Chinnavedampatti, Coimbatore 641 049, Tamil Nadu",
  },
  social: [
    { label: "LinkedIn", href: "#" },
    { label: "Instagram", href: "#" },
    { label: "YouTube", href: "#" },
  ],
} as const;

/** VERIFIED: open domains listed on the Microcosm Tech & Research Team recruitment poster. */
export const openDomains = [
  "Research & Scientific Publications",
  "Sustainability, Climate Tech & Green Innovation",
  "Artificial Intelligence, Deep Learning & Computer Vision",
  "Data Science & Analytics",
  "Full Stack Development & Cloud Technologies",
  "Internet of Things (IoT) & Embedded Systems",
  "Product Management & Innovation",
] as const;

/** VERIFIED: "Why join" points from the recruitment poster. */
export const whyJoin = [
  { title: "Real-time projects", text: "Hands-on, industry-oriented work." },
  { title: "Expert mentorship", text: "Learn from domain experts and seniors." },
  { title: "A stronger résumé", text: "Portfolio work you can showcase." },
] as const;

export const mainNav: NavGroup[] = [
  { label: "Home", to: "/" },
  { label: "The Institution", to: "/about" },
  {
    label: "Capabilities",
    to: "/programs",
    children: [
      { label: "Amplified Tracks", to: "/amplified-tracks", description: "Mentored student development pathway" },
      { label: "Campus Sustainability", to: "/programs/campus-sustainability", description: "Energy, water, waste and green cover" },
      { label: "Livestock Initiatives", to: "/programs/livestock", description: "Welfare, care and monitoring" },
      { label: "Livelihood Projects", to: "/programs/livelihood", description: "Community and farmer livelihoods" },
      { label: "Research and Innovation", to: "/programs/research-innovation", description: "Applied research and new tools" },
    ],
  },
  {
    label: "Results",
    to: "/achievements",
    children: [
      { label: "Student Achievements", to: "/achievements", description: "Hackathons, research and leadership" },
      { label: "Our Recognition", to: "/achievements#recognition", description: "Milestones and recognition" },
      { label: "Events and Competitions", to: "/events", description: "Upcoming and past events" },
      { label: "Impact Stories", to: "/achievements#stories", description: "Stories from the field" },
    ],
  },
  {
    label: "Solutions",
    to: "/projects",
    children: [
      { label: "Explore Projects", to: "/projects", description: "The full project portfolio" },
      { label: "Campus Initiatives", to: "/projects?category=campus", description: "Projects on our campus" },
      { label: "Livestock Projects", to: "/projects?category=livestock", description: "Animal care and monitoring" },
      { label: "Livelihood Projects", to: "/projects?category=livelihood", description: "Community-centred work" },
    ],
  },
];

export const footerNav = [
  {
    title: "The Institution",
    links: [
      { label: "About us", to: "/about" },
      { label: "Partner with us", to: "/get-involved" },
      { label: "Contact", to: "/contact" },
      { label: "Login", to: "/login" },
    ],
  },
  {
    title: "Capabilities",
    links: [
      { label: "Amplified Tracks", to: "/amplified-tracks" },
      { label: "Campus Sustainability", to: "/programs/campus-sustainability" },
      { label: "Livestock Initiatives", to: "/programs/livestock" },
      { label: "Livelihood Projects", to: "/programs/livelihood" },
    ],
  },
  {
    title: "Results and solutions",
    links: [
      { label: "Projects", to: "/projects" },
      { label: "Student achievements", to: "/achievements" },
      { label: "Students", to: "/students" },
      { label: "Events", to: "/events" },
    ],
  },
] as const;
