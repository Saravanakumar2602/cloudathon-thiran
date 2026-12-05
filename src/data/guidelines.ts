export interface GuidelineTocItem {
  id: string;
  number: string;
  title: string;
}

export interface EvaluationCriterion {
  parameter: string;
  marks: number;
  summary: string;
}

export const GUIDELINES_TOC: GuidelineTocItem[] = [
  {
    id: "official-presentation-template",
    number: "PPT",
    title: "Official Presentation Template",
  },
  { id: "event-overview", number: "01", title: "Event Overview" },
  { id: "eligibility", number: "02", title: "Eligibility and Team Formation" },
  { id: "project-domains", number: "03", title: "Project Domains" },
  {
    id: "general-participation",
    number: "04",
    title: "General Participation Guidelines",
  },
  { id: "technical-guidelines", number: "05", title: "Technical Guidelines" },
  {
    id: "submission-requirements",
    number: "06",
    title: "Submission Requirements",
  },
  { id: "event-rules", number: "07", title: "Event Rules and Regulations" },
  { id: "evaluation-stages", number: "08", title: "Evaluation Stages" },
  { id: "evaluation-criteria", number: "09", title: "Evaluation Criteria" },
  { id: "awards-recognition", number: "10", title: "Awards and Recognition" },
  { id: "important-instructions", number: "11", title: "Important Instructions" },
];

export const ELIGIBILITY_RULES = [
  "Open to Engineering students.",
  "Each team must have 5–6 members.",
  "Every team must nominate one Team Leader.",
  "Each team must register with a unique project title and problem statement.",
  "A student can participate in only one team.",
  "Interdisciplinary participation is encouraged.",
] as const;

export const GENERAL_PARTICIPATION_RULES = [
  "Every project must meaningfully utilize at least one cloud platform: AWS, Microsoft Azure, GCP or OCI.",
  "Every project must address at least one of the 17 UN Sustainable Development Goals.",
  "Projects must solve clearly identified real-world problems.",
  "Teams must demonstrate a working prototype or MVP.",
  "Reusing existing projects without substantial original development is prohibited.",
] as const;

export const TECHNICAL_REQUIREMENTS = [
  "Cloud-based application deployment.",
  "Cloud architecture and service integration.",
  "API-based communication wherever applicable.",
  "Authentication and authorization.",
  "Data protection and encryption.",
  "Error handling, logging and monitoring.",
  "GitHub or equivalent version-controlled repository.",
  "Functional demonstration.",
] as const;

export const ADVANCED_TECHNICAL_EXPECTATIONS = [
  "AI/ML integration.",
  "Generative AI and intelligent agents.",
  "IoT integration or simulation.",
  "Real-time processing and streaming.",
  "Serverless architecture and microservices.",
  "Infrastructure as Code.",
  "Cloud-native databases and storage.",
  "Dashboards and data visualization.",
  "Automated testing and CI/CD.",
  "Security monitoring and vulnerability assessment.",
] as const;

export const CLOUD_RESOURCE_MANAGEMENT = [
  "Teams are responsible for managing their own cloud accounts, free-tier quotas, and student credits responsibly across AWS, Microsoft Azure, GCP, or OCI.",
  "Use least-privilege IAM roles, scoped API keys, and environment variables; never commit credentials or secrets to version control.",
  "Design architectures with cost-awareness, automated shutdown or budget alerts where applicable, and clean up temporary resources after evaluation.",
  "Ensure strict compliance with cloud provider acceptable-use policies; unauthorized resource provisioning, cryptomining, or abuse is prohibited.",
] as const;

export const SUBMISSION_REQUIREMENTS = [
  "Working prototype / functional MVP.",
  "Deployed application URL or API endpoint.",
  "GitHub repository.",
  "README documentation.",
  "Architecture and deployment documentation.",
  "Test cases and demonstration evidence.",
  "Final presentation (maximum 10 slides).",
  "Short demonstration video, if requested.",
] as const;

export const EVENT_RULES = [
  "All selected team members must be present on campus throughout the 8-hour hackathon.",
  "Teams must work within the officially allotted duration.",
  "Originality and innovation are mandatory.",
  "Plagiarism, duplicate submissions and unauthorized project reuse result in disqualification.",
  "External paid APIs, tools or services require prior approval.",
  "Only legally accessible, open or original datasets may be used.",
  "Third-party libraries, APIs, datasets and AI models must be acknowledged.",
  "Follow ethical AI, data privacy and cybersecurity principles.",
  "No unauthorized access or cloud resource misuse.",
  "Changes in team composition require organizing committee approval.",
  "Evaluation committee decisions are final.",
] as const;

export const EVALUATION_CRITERIA: EvaluationCriterion[] = [
  {
    parameter: "Problem Identification and Relevance",
    marks: 10,
    summary: "Clarity of the real-world problem and practical domain need.",
  },
  {
    parameter: "Innovation and Originality",
    marks: 15,
    summary: "Novelty of the approach and original engineering contribution.",
  },
  {
    parameter: "Technical Implementation",
    marks: 20,
    summary: "Code quality, API integration, security, and engineering rigor.",
  },
  {
    parameter: "Cloud Architecture and Deployment",
    marks: 15,
    summary:
      "Effective use of AWS, Azure, GCP, or OCI services and live deployment.",
  },
  {
    parameter: "AI/ML, IoT or Emerging Technology Integration",
    marks: 10,
    summary:
      "Meaningful integration of AI/ML, GenAI, IoT, or cloud-native patterns.",
  },
  {
    parameter: "Working Prototype and Performance",
    marks: 15,
    summary: "Functional MVP reliability, responsiveness, and test evidence.",
  },
  {
    parameter: "SDG Alignment and Social Impact",
    marks: 5,
    summary: "Measurable alignment with the 17 UN Sustainable Development Goals.",
  },
  {
    parameter: "Presentation and Demonstration",
    marks: 10,
    summary: "Clarity of architecture walkthrough, live demo, and slide deck.",
  },
];

export const TOTAL_EVALUATION_MARKS = EVALUATION_CRITERIA.reduce(
  (sum, item) => sum + item.marks,
  0
);

export const IMPORTANT_INSTRUCTIONS = [
  "Each member in a team is required to purchase an individual ticket.",
  "Participants must bring their own laptops and required development equipment.",
  "Projects must be ready at scheduled checkpoints.",
  "All project deliverables must be submitted before the announced deadline.",
  "Failure to comply may result in disqualification.",
  "The organizing committee may modify schedules and guidelines when necessary.",
] as const;
