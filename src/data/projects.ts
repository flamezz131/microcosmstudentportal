import { images } from "@/data/images";
import type { Project } from "@/types";

/**
 * Project portfolio.
 * VERIFIED (isDemo: false): project names and partners supplied by the team:
 *   elephant conservation CV (with the Lakshmi Mittal and Family South Asia Institute,
 *   Harvard University), the campus Sustainability Dashboard, Dairy CV and this platform.
 * Descriptions, objectives and milestones are summaries written for the website:
 * review them with the project leads before publishing.
 * Entries with isDemo: true are placeholders for the remaining projects (15+ in total).
 */
export const projects: Project[] = [
  {
    slug: "elephant-conservation-cv",
    title: "Elephant Conservation & Conflict Mitigation",
    category: "Environmental Intelligence",
    summary: "Computer vision for elephant conservation and human–elephant conflict mitigation, with the Lakshmi Mittal and Family South Asia Institute, Harvard University.",
    description:
      "A research collaboration with the Lakshmi Mittal and Family South Asia Institute, Harvard University, applying computer vision to elephant conservation. The work focuses on detecting elephants in camera imagery so that communities and field teams can be alerted early, reducing conflict and protecting both people and elephants.",
    status: "Active",
    image: images.elephant,
    imageAlt: "An elephant in its natural habitat",
    partner: "Lakshmi Mittal and Family South Asia Institute, Harvard University",
    objectives: ["Detect elephants reliably in camera-trap and field imagery", "Support early-warning approaches that reduce human–elephant conflict", "Contribute evidence to conservation research"],
    methods: ["Image dataset curation and annotation", "Object detection models", "Field validation with partners"],
    team: [{ role: "Student researchers", count: 0 }],
    milestones: [],
    programSlug: "research-innovation",
    isDemo: false,
  },
  {
    slug: "campus-sustainability-dashboard",
    title: "Campus Sustainability Dashboard",
    category: "Campus Sustainability",
    summary: "A centralized dashboard that showcases campus sustainability data in one place.",
    description:
      "The Sustainability Intelligence Dashboard brings the campus's sustainability information into a single, centralized view, so students, staff and visitors can see how the campus is doing across resources such as energy, water and waste. It was formally launched at Kumaraguru Institutions with the Kumaraguru School of Innovation.",
    status: "Active",
    image: images.analytics,
    imageAlt: "Analytics dashboard on a screen (reference photo)",
    partner: "Kumaraguru Institutions · Kumaraguru School of Innovation",
    objectives: ["Centralize campus sustainability data in one dashboard", "Make campus performance visible and easy to understand", "Support evidence-based campus decisions"],
    methods: ["Data integration", "Dashboard design and development", "Launch and stakeholder review"],
    team: [],
    milestones: [{ title: "Dashboard launched at Kumaraguru Institutions", done: true }],
    programSlug: "campus-sustainability",
    isDemo: false,
  },
  {
    slug: "dairy-cv",
    title: "Dairy CV",
    category: "Livestock",
    summary: "Computer vision applied to dairy livestock care and monitoring.",
    description:
      "Dairy CV applies computer vision to dairy farming, using camera imagery to support the observation and care of dairy cattle and to make monitoring easier for farmers and caretakers.",
    status: "Active",
    image: images.dairyCow,
    imageAlt: "Dairy cow in a field (reference photo)",
    imagePosition: "8% 50%",
    objectives: ["Use camera imagery to support dairy cattle monitoring", "Reduce manual observation effort for caretakers", "Connect livestock work with farmer livelihoods"],
    methods: ["Image data collection", "Computer vision models", "Field testing"],
    team: [],
    milestones: [],
    programSlug: "livestock",
    isDemo: false,
  },
  {
    slug: "sustainability-intelligence-platform",
    title: "Sustainability Intelligence Platform",
    category: "AI & Innovation",
    summary: "A private AI platform that brings projects, people and knowledge into one secure workspace.",
    description:
      "The organization's own intelligence platform: a role-based portal for students, mentors and administrators, with a privately hosted language model that answers with citations and respects access permissions.",
    status: "Active",
    image: images.circuit,
    imageAlt: "Circuit board close-up (reference photo)",
    objectives: ["Role-based portal for students, mentors and administrators", "Private, permission-aware AI assistant", "Evidence-backed progress reporting"],
    methods: ["Local model serving and evaluation", "Retrieval with document-level access control", "Human review of AI-proposed actions"],
    team: [],
    milestones: [
      { title: "Model evaluation baseline", done: true },
      { title: "Secure database foundation", done: true },
      { title: "Portal foundation", done: false },
      { title: "AI assistant integration", done: false },
    ],
    programSlug: "research-innovation",
    isDemo: false,
  },
  {
    slug: "community-livelihood-lab",
    title: "Community Livelihood Lab",
    category: "Livelihood",
    summary: "Connecting student teams with rural partners to co-design livelihood solutions.",
    description:
      "A collaboration model in which students and community partners identify livelihood challenges together and test practical, low-cost responses in agriculture and resource use.",
    status: "Planning",
    image: images.handsPlant,
    imageAlt: "Hands holding a seedling",
    objectives: ["Map partner communities and needs", "Run co-design workshops", "Pilot one intervention with partners"],
    methods: ["Field visits", "Semi-structured interviews", "Co-design workshops"],
    team: [{ role: "Student members", count: 5 }, { role: "Mentors", count: 2 }],
    milestones: [
      { title: "Partner mapping", done: true },
      { title: "Needs study", done: false },
    ],
    programSlug: "livelihood",
    isDemo: true,
  },
  {
    slug: "campus-living-lab",
    title: "Campus Living Lab",
    category: "Campus Sustainability",
    summary: "Field research on campus green spaces, biodiversity and microclimate.",
    description:
      "Students use the campus as a living laboratory, surveying vegetation, recording microclimate observations and testing how green infrastructure supports a cooler, healthier campus.",
    status: "Active",
    image: images.fieldResearch,
    imageAlt: "Students conducting field research among plants",
    objectives: ["Survey and map campus green cover", "Record seasonal microclimate data", "Recommend planting priorities"],
    methods: ["Quadrat surveys", "Tablet-based field data capture", "GIS mapping"],
    team: [{ role: "Student members", count: 7 }, { role: "Mentors", count: 1 }],
    milestones: [{ title: "Survey design", done: true }, { title: "First seasonal survey", done: false }],
    programSlug: "campus-sustainability",
    isDemo: true,
  },
  {
    slug: "environmental-intelligence-studio",
    title: "Environmental Intelligence Studio",
    category: "Environmental Intelligence",
    summary: "A student studio exploring environmental data and decision-support tools.",
    description:
      "Students turn environmental datasets into clear, honest decision-support tools, with attention to data provenance, uncertainty and how results are communicated.",
    status: "Active",
    image: images.seedlings,
    imageAlt: "Seedlings growing in pots (reference photo)",
    objectives: ["Curate reliable open environmental datasets", "Prototype decision-support views", "Document methods for reuse"],
    methods: ["Data engineering", "Exploratory analysis", "Visual design reviews"],
    team: [{ role: "Student members", count: 5 }, { role: "Mentors", count: 1 }],
    milestones: [{ title: "Dataset inventory", done: true }, { title: "Prototype dashboard", done: false }],
    programSlug: "research-innovation",
    isDemo: true,
  },
];

/** URL filter keys used by /projects?category=... */
export const categoryFilters: { key: string; label: string; match: Project["category"] | null }[] = [
  { key: "all", label: "All projects", match: null },
  { key: "campus", label: "Campus Sustainability", match: "Campus Sustainability" },
  { key: "livestock", label: "Livestock", match: "Livestock" },
  { key: "livelihood", label: "Livelihood", match: "Livelihood" },
  { key: "environment", label: "Environmental Intelligence", match: "Environmental Intelligence" },
  { key: "ai", label: "AI & Innovation", match: "AI & Innovation" },
];
