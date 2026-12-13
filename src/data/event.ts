export interface NavLinkItem {
  label: string;
  href: string;
}

export interface ProjectDomain {
  code: string;
  title: string;
  description: string;
  iconName:
    | "brain"
    | "cloud"
    | "cpu"
    | "shield"
    | "database"
    | "heartPulse"
    | "sprout"
    | "building"
    | "factory"
    | "blocks"
    | "sparkles"
    | "alertTriangle"
    | "lightbulb";
}

export interface ParticipationHighlight {
  title: string;
  detail: string;
  metric: string;
}

export interface EvaluationStage {
  round: string;
  title: string;
  mode: "Online" | "Offline (On-Campus)";
  dateLabel: string;
  summary: string;
  focusAreas: string[];
}

export interface AwardCategory {
  title: string;
  tier: "Top Honors" | "Special Category";
  description: string;
}

export interface PptTemplateConfig {
  /** Public URL path relative to the `public/` directory. */
  publicPath: string;
  /** Suggested filename when a participant downloads the presentation template. */
  downloadFilename: string;
  /** Maximum slides allowed by the official guidelines. */
  maxSlides: number;
  /** Official instruction displayed on the template card. */
  instruction: string;
}

export const PPT_TEMPLATE_CONFIG: PptTemplateConfig = {
  publicPath: "/ppt/Cloudathon_2027_Presentation_Template.pptx",
  downloadFilename: "cloudathon-2027-ppt-template.pptx",
  maxSlides: 10,
  instruction:
    "All participating teams are requested to prepare their presentations using the official Cloudathon 2027 PPT template.",
};

export const EVENT_BRANDING = {
  parentEvent: "THIRAN 2027",
  parentTagline: "Confluence of Talents",
  eventName: "CLOUDATHON 2027",
  fullTitle: "THIRAN 2027 – CLOUDATHON",
  tagline:
    "Developing innovative, scalable, and sustainable cloud-based solutions to address real-world challenges.",
  institution: "Sri Eshwar College of Engineering",
  department: "Department of IT & CSBS",
  location: "Coimbatore, Tamil Nadu, India",
  durationLabel: "8-Hour On-Campus Hackathon",
  teamSizeLabel: "5–6 Members per Team",
  logos: {
    event: {
      src: "/images/logo-BIXcJAuK.png",
      alt: "Sri Eshwar Thiran 2027 logo",
      width: 1348,
      height: 617,
    },
  },
} as const;

export const EVENT_TICKETS_URL = "https://www.theticket9.com/event/thiran-2027";
export const EVENT_WHATSAPP_URL =
  "https://chat.whatsapp.com/IVgyISyjhO33ZWbYrnrGwn?s=cl&p=a&iam=2";

export const NAV_LINKS: NavLinkItem[] = [
  { label: "Home", href: "/" },
  { label: "Guidelines", href: "/guidelines" },
  { label: "Register", href: "/register" },
  { label: "Submit PPT", href: "/submit" },
];

export const CLOUD_PLATFORMS = [
  "Amazon Web Services (AWS)",
  "Microsoft Azure",
  "Google Cloud Platform (GCP)",
  "Oracle Cloud Infrastructure (OCI)",
] as const;

export const PROJECT_DOMAINS: ProjectDomain[] = [
  {
    code: "D01",
    title: "Artificial Intelligence and Machine Learning",
    description:
      "Predictive modeling, computer vision, NLP, and scalable ML inference pipelines hosted on cloud infrastructure.",
    iconName: "brain",
  },
  {
    code: "D02",
    title: "Cloud Computing and Serverless Applications",
    description:
      "Event-driven architectures, managed microservices, container orchestration, and resilient cloud-native systems.",
    iconName: "cloud",
  },
  {
    code: "D03",
    title: "Internet of Things and Smart Systems",
    description:
      "Connected sensor telemetry, edge-to-cloud ingestion, and real-time device monitoring or simulation.",
    iconName: "cpu",
  },
  {
    code: "D04",
    title: "Cybersecurity and Digital Forensics",
    description:
      "Threat detection, zero-trust access architectures, vulnerability assessment, and incident investigation tooling.",
    iconName: "shield",
  },
  {
    code: "D05",
    title: "Big Data Analytics and Business Intelligence",
    description:
      "High-volume data processing, interactive analytical dashboards, and actionable decision-support pipelines.",
    iconName: "database",
  },
  {
    code: "D06",
    title: "Smart Healthcare and Medical Technology",
    description:
      "Clinical workflow support, diagnostic assistance, remote patient monitoring, and accessible health platforms.",
    iconName: "heartPulse",
  },
  {
    code: "D07",
    title: "Smart Agriculture and Environmental Sustainability",
    description:
      "Precision farming, resource conservation, climate monitoring, and ecological sustainability solutions.",
    iconName: "sprout",
  },
  {
    code: "D08",
    title: "Smart Cities and Transportation",
    description:
      "Urban mobility optimization, civic infrastructure monitoring, traffic intelligence, and public service platforms.",
    iconName: "building",
  },
  {
    code: "D09",
    title: "Industry 4.0 and Industrial Automation",
    description:
      "Digital twins, predictive maintenance, automated quality inspection, and smart manufacturing workflows.",
    iconName: "factory",
  },
  {
    code: "D10",
    title: "Blockchain and Decentralized Applications",
    description:
      "Verifiable ledgers, tamper-evident audit trails, smart contracts, and decentralized trust systems.",
    iconName: "blocks",
  },
  {
    code: "D11",
    title: "Generative AI and Intelligent Agents",
    description:
      "Retrieval-augmented workflows, autonomous multi-step agents, and responsible foundation-model applications.",
    iconName: "sparkles",
  },
  {
    code: "D12",
    title: "Disaster Management and Public Safety",
    description:
      "Early-warning systems, emergency response coordination, resilient communications, and civic safety intelligence.",
    iconName: "alertTriangle",
  },
  {
    code: "D13",
    title: "Open Innovation",
    description:
      "Cross-disciplinary, original cloud-based solutions addressing real-world challenges beyond predefined tracks.",
    iconName: "lightbulb",
  },
];

export const PARTICIPATION_HIGHLIGHTS: ParticipationHighlight[] = [
  {
    metric: "1st–4th Year",
    title: "Engineering Students",
    detail:
      "Open exclusively to engineering students, with interdisciplinary team collaboration strongly encouraged.",
  },
  {
    metric: "5–6",
    title: "Members per Team",
    detail:
      "Collaborative squads led by one nominated Team Leader, registered with a unique title and problem statement.",
  },
  {
    metric: "Real-World",
    title: "Problem-Solving Focus",
    detail:
      "Solutions must address clearly identified practical challenges with measurable technical and societal value.",
  },
  {
    metric: "Cloud MVP",
    title: "Working Cloud-Based Prototypes",
    detail:
      "Every team builds and demonstrates a live prototype deployed on AWS, Microsoft Azure, GCP, or OCI.",
  },
  {
    metric: "17 SDGs",
    title: "Sustainable Development Goals Alignment",
    detail:
      "Each project must meaningfully align with at least one of the 17 UN Sustainable Development Goals.",
  },
];

export const EVALUATION_STAGES: EvaluationStage[] = [
  {
    round: "Round 1",
    title: "Registration & PPT Submission",
    mode: "Online",
    dateLabel: "14 Dec 2026 – 05 Jan 2027",
    summary:
      "Opens 14 Dec 2026 and closes 05 Jan 2027. Idea and problem statement validation through the official PPT submission. No elimination.",
    focusAreas: [
      "Registration & PPT submission opens on 14 Dec 2026",
      "Submission deadline: 05 Jan 2027 (official deck, max 10 slides)",
      "Idea and real-world problem statement validation",
      "No elimination — all registered teams advance to Round 2",
    ],
  },
  {
    round: "Round 2",
    title: "Online Idea Validation & Prelims",
    mode: "Online",
    dateLabel: "06 Jan – 10 Jan 2027",
    summary:
      "Live online idea validation and prelims conducted via Google Meet (06 Jan – 10 Jan 2027) to evaluate architecture, feasibility, and readiness.",
    focusAreas: [
      "Scheduled between 06 Jan and 10 Jan 2027 via Google Meet",
      "Live online presentation and idea validation review",
      "Feasibility check for building the working cloud prototype",
      "Shortlisting of teams for the Final On-Campus Hackathon",
    ],
  },
  {
    round: "Round 3",
    title: "Final On-Campus Hackathon",
    mode: "Offline (On-Campus)",
    dateLabel: "28 Jan 2027 • 8 Hours",
    summary:
      "Phase 1 (FN): Prototype Development & Technical Review. Phase 2 (AN): Final Demonstration & Evaluation.",
    focusAreas: [
      "Phase 1 (FN): Live prototype development on AWS, Azure, GCP, or OCI",
      "Phase 1 (FN): Mid-hackathon technical checkpoint & code review",
      "Phase 2 (AN): Final live end-to-end demonstration of the cloud MVP",
      "Phase 2 (AN): Final jury evaluation and award selection",
    ],
  },
];

export const AWARDS_LIST: AwardCategory[] = [
  {
    title: "Overall Winner",
    tier: "Top Honors",
    description:
      "Awarded to the highest-scoring team demonstrating exceptional engineering execution, cloud architecture, and real-world impact.",
  },
  {
    title: "First Runner-Up",
    tier: "Top Honors",
    description:
      "Recognizes the second highest-ranking team for strong technical depth, functional prototype delivery, and presentation clarity.",
  },
  {
    title: "Second Runner-Up",
    tier: "Top Honors",
    description:
      "Honors the third-placed team for well-structured cloud implementation, originality, and problem validation.",
  },
  {
    title: "Best Cloud-Native Solution",
    tier: "Special Category",
    description:
      "Recognizes exemplary use of cloud-native patterns, microservices, serverless computing, IaC, and scalable deployment.",
  },
  {
    title: "Best AI/ML Integration",
    tier: "Special Category",
    description:
      "Awarded for impactful, well-engineered integration of machine learning, generative AI, or intelligent agent workflows.",
  },
  {
    title: "Best Social Impact Solution",
    tier: "Special Category",
    description:
      "Honors the solution demonstrating the strongest alignment with the UN Sustainable Development Goals and societal benefit.",
  },
];
