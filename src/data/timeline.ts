/**
 * Everything the year grid shows. Time is counted in months since Jan 2022,
 * so a value of 0 is January 2022 and 12 is January 2023.
 */

export const START_YEAR = 2022

/** Month index for a calendar year and month (1–12). */
export const month = (year: number, m: number) => (year - START_YEAR) * 12 + (m - 1)

const today = new Date()
/** Just past the current month: ongoing bars run up to and past this line. */
export const NOW = month(today.getFullYear(), today.getMonth() + 1) + 1

export type TimelineKind = "role" | "project" | "study"

export interface Milestone {
  at: number
  /** Use "\n" to stack the label on two lines */
  label: string
}

export interface TimelineItem {
  id: string
  group: "Work" | "Projects" | "Education"
  kind: TimelineKind
  title: string
  subtitle: string
  /** One or more [start, end] spans; an end of NOW means ongoing */
  spans: [number, number][]
  milestones: Milestone[]
  /** Draw in the accent colour */
  accent?: boolean
  when: string
  award?: string
  summary: string
  points: string[]
  tech: string[]
  image?: string
  /** Pixel height of the 1600px-wide screenshot, so the space is reserved before it loads */
  imageHeight?: number
  imageAlt?: string
  /** Section id on the adding-machine tape */
  tape?: string
}

export const timeline: TimelineItem[] = [
  {
    id: "orion",
    group: "Work",
    kind: "role",
    title: "Orion Health",
    subtitle: "Intern → Graduate",
    spans: [[month(2025, 11), NOW]],
    milestones: [
      { at: month(2025, 11), label: "Intern" },
      { at: month(2026, 11), label: "Graduate" },
    ],
    accent: true,
    when: "Nov 2025 – Present",
    summary:
      "Patient Engagement team, building the Digital Front Door product for healthcare providers. Joined as an intern and stayed on as a graduate.",
    points: [
      "Building components for a new product for Canadian customers",
      "Drove customer platform upgrades from v7.3 to v9.1.0 across Webpack, Strapi and Kubernetes",
      "Supported the Strapi v4 → v5 migration across test, development and production",
      "Improved screen-reader accessibility and Google Maps integration",
    ],
    tech: ["React", "TypeScript", "Python", "Java", "Strapi", "Docker", "Kubernetes", "AWS"],
    tape: "work",
  },
  {
    id: "aderant",
    group: "Work",
    kind: "role",
    title: "Aderant",
    subtitle: "Intern ×2",
    spans: [
      [month(2024, 11), month(2025, 3)],
      [month(2025, 7), month(2025, 11)],
    ],
    milestones: [
      { at: month(2024, 11), label: "First Internship" },
      { at: month(2025, 7), label: "Second Internship" },
    ],
    when: "Nov 2024 – Feb 2025 · Jul – Oct 2025",
    summary: "Two internships on Cloud-GL, Aderant's cloud financial platform for law firms.",
    points: [
      "Co-built and deployed 2 micro-frontend components for the internal Product Library",
      "Co-developed a production-grade REST API extending core functionality across Cloud-GL",
      "Built Stridyn Data API migration scripts, converting legacy schemas and automating full CRUD for report entities",
      "Authored 3 feature pages against client requirements",
      "Led i18n with automated string detection and moved 3+ repos to pnpm",
    ],
    tech: ["React", "TypeScript", "Node.js", "Express", "Python", "Docker", "Kubernetes"],
  },
  {
    id: "sam",
    group: "Work",
    kind: "role",
    title: "Seriously Addictive Maths",
    subtitle: "Lead Maths Tutor",
    spans: [[month(2023, 2), NOW]],
    milestones: [{ at: month(2024, 1), label: "Promoted to\nLead Maths Tutor" }],
    when: "2023 – Present",
    summary: "Leading small-group maths tuition, mentoring students and coordinating other tutors.",
    points: [
      "Teach problem-solving-first maths to students across a wide range of ages and abilities",
      "Plan teaching material and lesson structure for each session",
      "Mentor junior tutors and coordinate session planning",
    ],
    tech: [],
  },
  {
    id: "turing",
    group: "Projects",
    kind: "project",
    title: "Professor Turing",
    subtitle: "Socratic AI Tutor",
    spans: [[month(2025, 3), month(2025, 12)]],
    milestones: [{ at: month(2025, 11), label: "★ Best Project, Games & Education" }],
    accent: true,
    when: "Mar – Nov 2025",
    award: "Best Project Award, Games & Education category",
    summary:
      "An education platform with course-aware AI agents: a Socratic tutor, an AI interviewer with live code analysis, and a VS Code extension for in-editor feedback.",
    points: [
      "Microservices backend with coursebook processing pipelines and student analytics",
      "Course-aware LLM agents via the VibekitSDK for adaptive learning paths",
      "Wrote a research paper on the platform and ran a user study to evaluate it",
    ],
    tech: ["React", "TypeScript", "Node.js", "Express", "PostgreSQL", "VibekitSDK", "E2B"],
    image: "/projects/professor-turing.webp",
    imageHeight: 878,
    imageAlt: "Professor Turing's home screen",
    tape: "turing",
  },
  {
    id: "intellimock",
    group: "Projects",
    kind: "project",
    title: "IntelliMock",
    subtitle: "AI Mock Interview Coach",
    spans: [[month(2025, 3), month(2025, 7)]],
    milestones: [{ at: month(2025, 6), label: "★ Top in Course" }],
    accent: true,
    when: "Mar – Jun 2025",
    award: "Top in Course",
    summary:
      "Personalised mock interviews built from a candidate's CV and the job description, analysing answers in real time.",
    points: [
      "Built to a startup-ready standard, from CV analysis to cloud deployment",
      "GPT-4o-mini via LangChain4j for adaptive questioning",
      "Deployed on Netlify, Render (Dockerised Spring Boot) and MongoDB Atlas",
    ],
    tech: [
      "React",
      "TypeScript",
      "Spring Boot",
      "Java",
      "MongoDB",
      "LangChain4j",
      "Vitest",
      "Docker",
    ],
    image: "/projects/intellimock.webp",
    imageHeight: 755,
    imageAlt: "IntelliMock's landing page",
    tape: "intellimock",
  },
  {
    id: "clinic",
    group: "Projects",
    kind: "project",
    title: "Clinic System",
    subtitle: "For the New Zealand College of Chinese Medicine",
    spans: [[month(2025, 1), NOW]],
    milestones: [],
    when: "Jan 2025 – Present",
    summary:
      "A full-stack app for the New Zealand College of Chinese Medicine, covering notes, appointment booking and clinical workflows.",
    points: [
      "REST APIs with Express and Supabase for patients, treatment records, bookings and auth",
      "Real-time search, time-zone-aware booking and role-based access",
    ],
    tech: ["React", "TypeScript", "Node.js", "Express", "Supabase", "Tailwind CSS"],
    image: "/projects/clinic-management.webp",
    imageHeight: 796,
    imageAlt: "The clinic system's dashboard",
    tape: "clinic",
  },
  {
    id: "uoa",
    group: "Education",
    kind: "study",
    title: "University of Auckland",
    subtitle: "BE (Hons) / BCom",
    spans: [[month(2022, 3), month(2026, 12)]],
    milestones: [
      { at: month(2023, 11), label: "Dean's List" },
      { at: month(2024, 11), label: "Dean's List" },
      { at: month(2026, 11), label: "Graduated\nFirst Class Honours" },
    ],
    accent: true,
    when: "Mar 2022 – Nov 2026",
    award: "Dean's Honours List, 2023 and 2024 · Graduated with First Class Honours",
    summary:
      "Conjoint BE (Hons) Software Engineering / BCom Finance, covering algorithms, architecture, networks and security, databases and operating systems, alongside investments, derivatives, corporate finance and machine learning for finance.",
    points: ["Top of course, SOFTENG 281", "Member of SESA, WDCC, AUES and GDSC"],
    tech: [],
    tape: "education",
  },
]
