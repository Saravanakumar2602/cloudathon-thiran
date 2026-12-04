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
    | "alertTriangle";
}

export interface ParticipationHighlight {
  title: string;
  detail: string;
  metric: string;
}

export interface EvaluationStage {
  round: string;
  title: string;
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
  eventName: "CLOUDATHON 2027",
  fullTitle: "THIRAN 2027 – CLOUDATHON",
  tagline: "Innovate. Build. Deploy. Transform.",
  institution: "Sri Eshwar College of Engineering",
  department: "Department of IT & CSBS",
  location: "Coimbatore, Tamil Nadu, India",
  durationLabel: "8-Hour On-Campus Hackathon",
  teamSizeLabel: "4–6 Members per Team",
  logos: {
    institution: {
      src: "/images/sece-logo.svg",
      alt: "Sri Eshwar College of Engineering logo",
      width: 160,
      height: 48,
    },
    event: {
      src: "/images/thiran-logo.svg",
      alt: "Thiran 2027 logo",
      width: 160,
      height: 48,
    },
  },
} as const;

export const EVENT_TICKETS_URL = "https://www.theticket9.com/event/thiran-2027";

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
];

export const PARTICIPATION_HIGHLIGHTS: ParticipationHighlight[] = [
  {
    metric: "UG / PG",
    title: "Engineering Students",
    detail:
      "Open exclusively to engineering students, with interdisciplinary team collaboration strongly encouraged.",
  },
  {
    metric: "4–6",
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
    title: "Idea Presentation and Problem Validation",
    summary:
      "Initial evaluation of problem clarity, domain relevance, cloud architecture plan, and originality of the proposed solution.",
    focusAreas: [
      "Clarity and real-world relevance of the problem statement",
      "Alignment with official Cloudathon 2027 domains and UN SDGs",
      "Proposed cloud platform selection and system architecture design",
      "Feasibility of building a working prototype within the hackathon",
    ],
  },
  {
    round: "Round 2",
    title: "Prototype Development and Technical Review",
    summary:
      "Mid-hackathon technical checkpoint assessing active cloud implementation, code quality, security practices, and progress toward an MVP.",
    focusAreas: [
      "Active implementation on AWS, Microsoft Azure, GCP, or OCI",
      "API design, authentication, data protection, and repository discipline",
      "Integration of emerging technologies such as AI/ML, IoT, or serverless",
      "Readiness and technical soundness at scheduled checkpoints",
    ],
  },
  {
    round: "Round 3",
    title: "Final Demonstration and Project Evaluation",
    summary:
      "Live functional demonstration of the deployed application, architecture walkthrough, and final jury scoring across the 100-mark rubric.",
    focusAreas: [
      "Live end-to-end demonstration of the working cloud prototype",
      "System performance, reliability, observability, and test evidence",
      "Documentation completeness including README and architecture specs",
      "Final presentation (maximum 10 slides) and jury Q&A",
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
