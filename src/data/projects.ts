import { images } from "@/data/images";
import type { Project, ProjectEdition } from "@/types";

/**
 * Project portfolio, divided into the two editions of Amplified.
 * Source: "Microcosm_Website_Project_Content.docx" (UI team handoff), itself drawn from
 * "Amplified track report 1.pptx" and "amplified 2.0 - Project & Team Details.pdf".
 *
 * 22 entries, not 22 distinct projects: five Amplified 1.0 projects carry on in 2.0 as Phase II
 * (`continues` points to the 1.0 entry). The handoff notes that the "Ongoing — Phase II" and
 * "Planned" labels are editorial assumptions: confirm status labels with the project leads.
 *
 * Images: the team supplied photos for the dashboard, elephant, sugarcane and Dairy Yatra projects
 * (these four are `featured` on the home page). Dairy animal, waste classification and fodder research
 * keep reference photos; every other project has no image and shows as a text card.
 */

export interface Edition {
  key: ProjectEdition;
  label: string;
  tagline: string;
  intro: string;
}

export const editions: Edition[] = [
  {
    key: "amplified-1",
    label: "Amplified 1.0",
    tagline: "Building the foundation for impactful innovation.",
    intro: "The first edition of Amplified focused on developing technology-driven solutions across environmental sustainability, wildlife conservation, agriculture and digital transformation.",
  },
  {
    key: "amplified-2",
    label: "Amplified 2.0",
    tagline: "Expanding innovation. Engineering meaningful impact.",
    intro: "Amplified 2.0 builds upon the foundations of its first edition, advancing existing research initiatives while introducing new projects across conversational AI, environmental intelligence, precision agriculture, institutional analytics and sustainable communities.",
  },
];

export const projectsIntro = {
  title: "Small ideas, amplified into real-world impact.",
  lead: "Microcosm brings together student innovators, researchers and domain experts to address real-world challenges through artificial intelligence, data science, sustainable technologies and digital innovation. From environmental conservation to agricultural intelligence and institutional transformation, our projects turn interdisciplinary research into practical, impact-driven solutions.",
};

type Entry = Omit<Project, "team" | "milestones" | "isDemo"> & Partial<Pick<Project, "team" | "milestones" | "isDemo">>;
const entry = (p: Entry): Project => ({ team: [], milestones: [], isDemo: false, ...p });

const UNIVERSITY = "Lakshmi Mittal and Family South Asia Institute, Harvard University";
const KSLI = "Kumaraguru Sustainability and Livelihood Institute (KSLI)";

export const projects: Project[] = [
  // ── Amplified 1.0 ─────────────────────────────────────────────
  entry({
    slug: "campus-sustainability-dashboard",
    edition: "amplified-1",
    // Shown on the home page (projects with photos supplied by the team).
    featured: true,
    title: "Sustainability Intelligence Dashboard",
    status: "Launched",
    summary: "A unified environmental intelligence platform developed for Kumaraguru Institutions to monitor, analyse and visualise campus sustainability indicators, enabling informed environmental decisions and transparent sustainability reporting.",
    image: images.dashboard,
    imageAlt: "The Sustainability Intelligence Dashboard on a laptop, showing carbon footprint, energy, water and waste figures",
    developedFor: "Kumaraguru Institutions",
    note: "Officially launched on 6 October 2026 by Tmt. Sudha Ramen, IFS.",
    objectives: [
      "Centralise campus energy, water, waste, carbon emissions and green cover data.",
      "Enable standardised carbon accounting and sustainability reporting.",
      "Provide interactive environmental analytics alongside live weather and air quality monitoring.",
    ],
    focusAreas: ["Sustainability Analytics", "Carbon Accounting", "Data Visualisation", "Live Environmental Monitoring"],
  }),
  entry({
    slug: "elephant-conservation-cv",
    edition: "amplified-1",
    // Shown on the home page (projects with photos supplied by the team).
    featured: true,
    title: "Elephant Conservation & Conflict Mitigation",
    status: "Ongoing",
    summary: "An AI-powered research initiative combining machine learning, computer vision and field intelligence to understand elephant behaviour and support the mitigation of human–elephant conflict across the Western Ghats–Nilgiris landscape.",
    image: images.elephant,
    imageAlt: "Two elephants and a calf dust-bathing on a grassland by the water",
    partner: UNIVERSITY,
    note: "Research support: USD 11,000 Faculty Research Grant.",
    objectives: [
      "Identify and re-identify individual elephants across different locations.",
      "Analyse elephant behaviour, herd composition and human–elephant proximity.",
      "Develop predictive intelligence to support early-warning systems and conflict mitigation.",
    ],
    focusAreas: ["Computer Vision", "Behavioural Intelligence", "Wildlife Monitoring", "Predictive AI"],
  }),
  entry({
    slug: "dairy-cv",
    edition: "amplified-1",
    title: "Dairy Animal Behaviour & Health Intelligence",
    status: "Prototype Developed",
    summary: "A computer vision research initiative focused on understanding dairy cattle behaviour, physical condition and health-related indicators through non-invasive, AI-powered visual monitoring.",
    image: images.dairyCow,
    imageAlt: "A dairy cow in a field (reference photo)",
    objectives: [
      "Automate cattle body condition assessment through deep learning.",
      "Classify cattle into indigenous and crossbred categories.",
      "Identify behavioural and physical changes to support early health assessment.",
    ],
    focusAreas: ["Computer Vision", "Deep Learning", "Body Condition Scoring", "Animal Behaviour Analysis"],
  }),
  entry({
    slug: "ksli-digital-platform",
    edition: "amplified-1",
    title: "KSLI Digital Platform",
    status: "Ongoing",
    summary: "A dedicated institutional platform for the Kumaraguru Sustainability and Livelihood Institute (KSLI), designed to bring its research, education, entrepreneurship, sustainability initiatives and community engagement together within a unified digital ecosystem.",
    developedFor: KSLI,
    objectives: [
      "Establish a centralised digital identity for KSLI.",
      "Showcase research, academic programmes, partnerships and community initiatives.",
      "Improve accessibility and visibility of sustainability and livelihood programmes.",
    ],
    focusAreas: ["Web Development", "Institutional Digital Transformation", "Content Management", "Community Engagement"],
  }),
  entry({
    slug: "sugarcane-survey-dashboard",
    edition: "amplified-1",
    // Shown on the home page (projects with photos supplied by the team).
    featured: true,
    title: "Sugarcane Survey & Analytics Dashboard",
    status: "Developed",
    summary: "A centralised agricultural analytics platform designed to collect, manage and interpret sugarcane cultivation data, enabling researchers to understand crop growth, fertigation practices and field performance across multiple locations.",
    image: images.sugarcane,
    imageAlt: "Rows of tall sugarcane in a field, with a path between them",
    note: "Project: EDF – Sugarcane Research Initiative.",
    objectives: [
      "Digitise sugarcane field surveys and agricultural observations.",
      "Analyse crop growth, biometric parameters and fertiliser application.",
      "Enable location-based comparisons and data-driven agricultural decisions.",
    ],
    focusAreas: ["Agricultural Analytics", "Field Data Management", "Interactive Dashboards", "Crop Monitoring"],
  }),
  entry({
    slug: "dairy-yatra-platform",
    edition: "amplified-1",
    // Shown on the home page (projects with photos supplied by the team).
    featured: true,
    title: "Dairy Yatra Digital Platform",
    status: "Developed",
    summary: "A digital platform developed for Dairy Yatra, a 15-day experiential learning programme connecting dairy and agricultural entrepreneurs from across India. The platform streamlines participant registration, application management and programme communication.",
    image: images.dairyYatra,
    // A poster with text: shown whole on its own cream background, never cropped.
    imageFit: "contain",
    imageBackdrop: "#f3eedd",
    imageAlt: "Dairy Yatra 2027 poster: Kumaraguru Institutions and Environmental Defense Fund present a 15-day transformative journey across India's dairy landscapes",
    developedFor: "Dairy Yatra",
    objectives: [
      "Simplify participant registration through structured online applications.",
      "Centralise participant information and application management.",
      "Provide an accessible digital experience showcasing the programme, cohorts and partners.",
    ],
    focusAreas: ["Full-Stack Development", "Application Management", "Workflow Digitisation", "Digital Engagement"],
  }),

  // ── Amplified 2.0 ─────────────────────────────────────────────
  entry({
    // Same project as Amplified 1.0 (same name and photo); this entry describes its second phase.
    slug: "elephant-conservation-cv-phase-ii",
    edition: "amplified-2",
    continues: "elephant-conservation-cv",
    title: "Elephant Conservation & Conflict Mitigation",
    status: "Ongoing — Phase II",
    summary: "An advanced wildlife intelligence initiative extending elephant identification and behavioural analysis towards an integrated AI-driven monitoring and human–elephant conflict mitigation system.",
    description:
      "The second phase of the elephant research begun in Amplified 1.0 with the Lakshmi Mittal and Family South Asia Institute, Harvard University. Building on the work to identify and re-identify individual elephants and analyse their behaviour across the Western Ghats–Nilgiris landscape, Amplified 2.0 develops it into a Human–Elephant Behavioural Intelligence & Mitigation System: integrating identification, behavioural recognition and herd intelligence models, predicting movement and human–elephant interaction risk, and advancing field validation and early warning.",
    image: images.elephant,
    imageAlt: "Two elephants and a calf dust-bathing on a grassland by the water",
    partner: "Harvard University",
    objectives: [
      "Integrate elephant identification, behavioural recognition and herd intelligence models.",
      "Develop movement prediction and human–elephant interaction risk assessment.",
      "Advance field validation and early-warning capabilities for wildlife conservation.",
    ],
    focusAreas: ["Multimodel AI", "Behavioural Prediction", "Computer Vision", "Wildlife Risk Intelligence"],
  }),
  entry({
    // Same project as Amplified 1.0 (same name and photo); this entry describes its second phase.
    slug: "dairy-cv-phase-ii",
    edition: "amplified-2",
    continues: "dairy-cv",
    title: "Dairy Animal Behaviour & Health Intelligence",
    status: "Ongoing — Phase II",
    summary: "An AI-powered cattle monitoring system extending visual classification capabilities towards continuous behavioural analysis and intelligent animal health monitoring.",
    description:
      "The second phase of the dairy computer vision research prototyped in Amplified 1.0. Building on deep-learning body condition assessment and the classification of cattle into indigenous and crossbred categories, Amplified 2.0 develops it into an Intelligent Dairy Cattle Monitoring System: analysing movement, posture and feeding-related behaviour, identifying unusual patterns and potential health concerns, and supporting non-invasive, data-driven dairy farm management.",
    image: images.dairyCow,
    imageAlt: "A dairy cow in a field (reference photo)",
    objectives: [
      "Analyse cattle movement, posture and feeding-related behaviour.",
      "Identify unusual behavioural patterns and potential health concerns.",
      "Support non-invasive, data-driven dairy farm management.",
    ],
    focusAreas: ["Computer Vision", "Behaviour Recognition", "Deep Learning", "Animal Health Intelligence"],
  }),
  entry({
    // Same project as the Amplified 1.0 dashboard (same name and photo); this entry describes its second phase.
    slug: "sustainability-intelligence-dashboard-phase-ii",
    edition: "amplified-2",
    continues: "campus-sustainability-dashboard",
    title: "Sustainability Intelligence Dashboard",
    status: "Ongoing — Phase II",
    summary: "An expanded sustainability intelligence ecosystem designed to advance institutional environmental monitoring through integrated live data, enhanced analytics and digital twin capabilities.",
    description:
      "The second phase of the Sustainability Intelligence Dashboard built in Amplified 1.0 and officially launched on 6 October 2026. Building on the launched platform for campus energy, water, waste, carbon emissions and green cover data, Amplified 2.0 expands real-time environmental data integration, enhances sustainability analytics and visual reporting, and explores campus digital twin capabilities for environmental monitoring.",
    image: images.dashboard,
    imageAlt: "The Sustainability Intelligence Dashboard on a laptop, showing carbon footprint, energy, water and waste figures",
    developedFor: "Kumaraguru Institutions",
    objectives: [
      "Expand real-time environmental data integration.",
      "Enhance sustainability analytics and visual reporting.",
      "Explore campus digital twin capabilities for environmental monitoring.",
    ],
    focusAreas: ["Digital Twin", "Sustainability Analytics", "Live Data Integration", "Environmental Intelligence"],
  }),
  entry({
    // Same project as Amplified 1.0 (same name and photo); this entry describes its second phase.
    slug: "sugarcane-survey-dashboard-phase-ii",
    edition: "amplified-2",
    continues: "sugarcane-survey-dashboard",
    title: "Sugarcane Survey & Analytics Dashboard",
    status: "Ongoing — Phase II",
    summary: "An enhanced agricultural intelligence platform transforming sugarcane cultivation data into actionable insights for researchers and agricultural stakeholders through advanced analytics and structured field data management.",
    description:
      "The second phase of the sugarcane dashboard developed in Amplified 1.0 for the EDF – Sugarcane Research Initiative. Building on digitised field surveys and the analysis of crop growth, biometric parameters and fertiliser application, Amplified 2.0 develops it into a Sugarcane Agricultural Intelligence Platform: strengthening field survey and crop monitoring workflows, comparing cultivation and fertigation practices, and expanding towards scalable analytics across crops and locations.",
    image: images.sugarcane,
    imageAlt: "Rows of tall sugarcane in a field, with a path between them",
    note: "Project: EDF – Sugarcane Research Initiative.",
    objectives: [
      "Strengthen digital field survey and crop monitoring workflows.",
      "Enable comparative analysis of cultivation and fertigation practices.",
      "Expand towards scalable agricultural analytics across crops and locations.",
    ],
    focusAreas: ["Precision Agriculture", "Agricultural Data Science", "Crop Analytics", "Decision Support"],
  }),
  entry({
    slug: "farmer-ai-voice-assistant",
    edition: "amplified-2",
    title: "Farmer AI — Intelligent Voice Assistant",
    status: "Planned",
    summary: "A phone-based AI assistant designed to provide dairy farmers with accessible, knowledge-driven guidance on animal health, nutrition, breeding and sustainable farming practices through natural voice conversations.",
    objectives: [
      "Deliver agricultural knowledge through ordinary phone calls.",
      "Provide context-aware responses using curated agricultural information.",
      "Improve access to reliable dairy farming and animal management guidance.",
    ],
    focusAreas: ["Retrieval-Augmented Generation (RAG)", "Voice AI", "Telephony Integration", "Agricultural Knowledge Systems"],
  }),
  entry({
    slug: "institute-ai-voice-assistant",
    edition: "amplified-2",
    title: "Institute AI — Academic Voice Assistant",
    status: "Planned",
    summary: "An intelligent voice-based communication system enabling parents to access their children’s academic information through ordinary telephone calls, without requiring an internet connection or mobile application on the caller’s end.",
    objectives: [
      "Provide authorised access to attendance, marks and leave information.",
      "Enable natural voice interactions in Tamil and English.",
      "Simplify communication between educational institutions and parents.",
    ],
    focusAreas: ["Voice AI", "RAG", "Multilingual AI", "Academic Data Integration", "Telephony"],
  }),
  entry({
    slug: "wildlife-ai-legal-assistant",
    edition: "amplified-2",
    title: "Wildlife AI — Legal Intelligence Assistant",
    status: "Planned",
    summary: "An AI-powered legal knowledge assistant designed to support forest officials in accessing Indian forest and wildlife legislation, relevant court judgments and procedural information through conversational interfaces.",
    objectives: [
      "Identify potentially applicable legal provisions for reported wildlife offences.",
      "Retrieve relevant legislation and judicial references.",
      "Support forest officials with investigation-related information and procedural guidance.",
    ],
    focusAreas: ["Legal AI", "Retrieval-Augmented Generation", "Wildlife Legislation", "Voice Intelligence"],
  }),
  entry({
    slug: "forest-fire-detection",
    edition: "amplified-2",
    title: "Intelligent Forest Fire Detection & Monitoring",
    status: "Planned",
    summary: "An integrated forest fire monitoring system combining satellite alerts, ground-based sensors and unmanned aerial vehicles to support early fire detection, location verification and emergency response.",
    objectives: [
      "Detect potential forest fires using multiple environmental data sources.",
      "Verify fire incidents through UAV-based aerial monitoring.",
      "Support real-time fire location mapping and perimeter tracking.",
    ],
    focusAreas: ["UAV Technology", "Remote Sensing", "IoT", "Computer Vision", "Disaster Intelligence"],
  }),
  entry({
    slug: "classroom-air-quality",
    edition: "amplified-2",
    title: "Smart Classroom Air Quality Monitoring",
    status: "Planned",
    summary: "An IoT-enabled environmental monitoring system designed to assess indoor air quality and classroom environmental conditions, supporting healthier and more comfortable learning spaces.",
    objectives: [
      "Monitor classroom air quality, temperature and humidity in real time.",
      "Provide interactive visualisation of environmental conditions.",
      "Identify air quality concerns to support timely interventions.",
    ],
    focusAreas: ["IoT", "Sensor Integration", "Environmental Analytics", "Real-Time Monitoring"],
  }),
  entry({
    // Same project as Amplified 1.0 (same name and photo); this entry describes its second phase.
    slug: "ksli-digital-platform-phase-ii",
    edition: "amplified-2",
    continues: "ksli-digital-platform",
    title: "KSLI Digital Platform",
    status: "Ongoing — Phase II",
    summary: "An integrated digital ecosystem for the Kumaraguru Sustainability and Livelihood Institute, connecting institutional research, sustainability projects, corporate social responsibility initiatives and community development programmes.",
    description:
      "The second phase of the KSLI platform begun in Amplified 1.0 to give the Kumaraguru Sustainability and Livelihood Institute a centralised digital identity. Amplified 2.0 develops it into an integrated digital ecosystem: completing the unified institutional website, establishing structured content management for projects, research and events, and strengthening public engagement with KSLI's sustainability initiatives.",
    developedFor: KSLI,
    objectives: [
      "Complete the development of a unified institutional website.",
      "Establish structured content management for projects, research and events.",
      "Strengthen public engagement and visibility of sustainability initiatives.",
    ],
    focusAreas: ["Full-Stack Development", "Content Management", "Institutional Digitalisation", "Social Impact"],
  }),
  entry({
    slug: "samathur-wetland-portal",
    edition: "amplified-2",
    title: "Samathur Wetland — Biodiversity & Conservation Portal",
    status: "Planned",
    summary: "A digital knowledge platform documenting the ecological significance and biodiversity of Samathur Wetland, bringing together field surveys, bird diversity assessments and information on local flora and fauna.",
    objectives: [
      "Digitally document wetland biodiversity and ecological observations.",
      "Centralise field surveys and conservation-related research.",
      "Promote environmental awareness and knowledge accessibility.",
    ],
    focusAreas: ["Biodiversity Documentation", "Ecological Data Management", "Web Development", "Wetland Conservation"],
  }),
  entry({
    slug: "manaparai-livelihood-dashboard",
    edition: "amplified-2",
    title: "Manaparai Agricultural & Livelihood Intelligence Dashboard",
    status: "Planned",
    summary: "A data-driven intelligence platform designed to analyse agricultural performance, farmer demographics, productivity and livelihood indicators in Manaparai, supporting evidence-based rural development initiatives.",
    objectives: [
      "Centralise agricultural, demographic and livelihood data.",
      "Identify meaningful trends through interactive analytics.",
      "Support informed agricultural and community development decisions.",
    ],
    focusAreas: ["Data Science", "Rural Analytics", "Agricultural Intelligence", "Data Visualisation"],
  }),
  entry({
    slug: "campus-circular-economy",
    edition: "amplified-2",
    title: "Campus Circular Economy Platform",
    status: "Planned",
    summary: "A campus-focused mobile platform enabling verified hostel students to exchange, donate or resell reusable products, promoting responsible consumption, affordability and sustainable living.",
    objectives: [
      "Create a trusted product exchange ecosystem for students.",
      "Extend the usable life of everyday products.",
      "Reduce campus waste and unnecessary expenditure.",
    ],
    focusAreas: ["Mobile Application Development", "Circular Economy", "Digital Marketplace", "Campus Sustainability"],
  }),
  entry({
    slug: "waste-classification",
    edition: "amplified-2",
    title: "AI-Powered Waste Classification & Segregation System",
    status: "Planned",
    summary: "An AI-enabled mobile application designed to classify waste through image recognition, verify segregation practices and provide actionable insights into institutional waste management performance.",
    image: images.wasteBins,
    imageAlt: "Segregated waste bins (reference photo)",
    objectives: [
      "Automatically classify dry and wet waste from images.",
      "Support verification of waste segregation at collection and sorting points.",
      "Monitor segregation compliance, waste quantities and recyclable recovery through an analytics dashboard.",
    ],
    focusAreas: ["Computer Vision", "Image Classification", "Waste Analytics", "Mobile Development"],
  }),
  entry({
    slug: "fodder-biotechnology",
    edition: "amplified-2",
    title: "Fodder Biotechnology Research",
    status: "Planned",
    summary: "A biotechnology research initiative exploring scientific approaches to fodder development, with the broader objective of supporting sustainable livestock nutrition and agricultural productivity.",
    image: images.seedlings,
    imageAlt: "Seedlings growing in pots (reference photo)",
    note: "Proposed scope, to be confirmed with mentors.",
    objectives: [
      "Explore biotechnology-based approaches to fodder development.",
      "Investigate opportunities for improving fodder quality and nutritional value.",
      "Support research towards sustainable livestock feeding practices.",
    ],
    focusAreas: ["Agricultural Biotechnology", "Fodder Research", "Livestock Nutrition", "Sustainable Agriculture"],
    // The handoff asks for this scope to be confirmed by mentors before publication.
    isDemo: true,
  }),
  entry({
    slug: "kia-student-analytics",
    edition: "amplified-2",
    title: "KIA — Student Analytics & Academic Intelligence Dashboard",
    status: "Planned",
    summary: "A centralised academic intelligence platform for Kumaraguru Institute of Agriculture, integrating five years of historical student records with current academic data to support comprehensive institutional analysis.",
    developedFor: "Kumaraguru Institute of Agriculture (KIA)",
    objectives: [
      "Centralise historical and current student academic records.",
      "Provide individual student profiles and batch-wise performance analytics.",
      "Enable structured academic reporting and institutional decision-making.",
    ],
    focusAreas: ["Educational Analytics", "Data Engineering", "Academic Performance Analysis", "Interactive Dashboards"],
  }),
];

/** URL filter keys used by /projects?category=... (the page is divided by Amplified edition). */
export const categoryFilters: { key: string; label: string; match: ProjectEdition | null }[] = [
  { key: "all", label: "All projects", match: null },
  ...editions.map((e) => ({ key: e.key, label: e.label, match: e.key })),
];

export const getEdition = (key: ProjectEdition) => editions.find((e) => e.key === key);

/** The Phase I project a Phase II project carries on, and the reverse. */
export const previousPhase = (p: Project) => (p.continues ? projects.find((q) => q.slug === p.continues) : undefined);
export const nextPhase = (p: Project) => projects.find((q) => q.continues === p.slug);

/** Address of the Projects page with one project's details open in a popup (there is no separate project page). */
export const projectPopupPath = (slug: string) => `/projects?project=${encodeURIComponent(slug)}`;
