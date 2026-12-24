// Everything a visitor reads lives here. Edit this file to update the desktop.
// Rule: real information only (source: Mustafa's resume). Leave a field undefined and the site
// hides it in production and shows a "not written yet" note in development.

export type Section = 'about' | 'projects' | 'experience' | 'skills' | 'achievements' | 'contact' | 'socials' | 'cv' | 'secret'

export const profile = {
  name: 'Mustafa Muhhamed',
  alias: 'TEVA',
  role: 'Senior Software Engineer',
  company: 'Datalentech',
  focus: 'Full-stack application development',
  education: 'B.Sc. Software Development, Zewail City University of Science and Technology',
  location: 'Cairo, Egypt',
  tagline: 'A developer who loves turning ideas into real products.',
  portrait: `${import.meta.env.BASE_URL}images/teva-portrait.jpg`, // BASE_URL keeps it working under a sub-path
  // the head inside the portrait, as fractions [x, y, w, h]: the pixel avatar is cut from here
  headCrop: [0.198, 0.094, 0.604, 0.614] as [number, number, number, number],
  summary:
    'Senior Software Engineer at Datalentech building production full-stack systems, from React/TypeScript interfaces to Python/FastAPI microservices on AWS. Built the authentication and RBAC layer and live plan streaming for a profit-optimization platform, and recruiter features for an AI-driven hiring platform live in production. Also experienced in IoT (MQTT, CoAP, Docker), embedded systems and machine learning.',
  intro:
    "I'm a senior software engineer at Datalentech, building production full-stack systems: React and TypeScript on the front, Python and FastAPI microservices on AWS behind them. I've built authentication and role-based access, streamed live plans from an optimizer to the screen, and shipped recruiter features on a hiring platform that is live in production. Away from the web stack I work with IoT, embedded systems and machine learning.",
  philosophy: [
    { word: 'Predict.', line: 'Think about where a product is heading before writing the first line.' },
    { word: 'Build.', line: 'Ship the real thing. Ideas only count once they run.' },
    { word: 'Explore.', line: 'Stay curious about tools, people and problems outside the brief.' },
  ],
  // Inferred from your photos and reference render. Remove anything that is not you.
  interests: ['Formula 1', 'Video games', 'Space and sci-fi', 'Reading about system design and product thinking'],
}

export type Project = {
  id: string
  name: string
  org?: string
  period?: string
  facts?: string[] // short, true, numbers first: shown big at the top of the document
  overview?: string
  problem?: string
  contribution?: string[]
  result?: string
  stack?: string[]
  architecture?: string
  screenshots?: string[] // file names under public/images/projects, e.g. 'paula-1.png'
  github?: string
  demo?: string
  internal?: boolean // company product: no public links
}

export const projects: Project[] = [
  {
    id: 'paula',
    name: 'PAULA',
    org: 'Datalentech',
    period: 'Jul 2025 – present',
    overview: "A profit-optimization platform that plans a large poultry processor's daily harvest, cutting and SKU allocation.",
    problem:
      'Every day the processor has to decide what to harvest, how to cut it and which SKUs to fill, for the best profit. The optimization runs are long, so planners need to see results before a whole run finishes.',
    contribution: [
      'Engineered features across the React/TypeScript frontend and the FastAPI microservices.',
      'Built the identity layer end to end: a FastAPI auth service on AWS Lambda (JWT, RBAC enforced at the API boundary, run sharing), a dual-mode API Gateway authorizer, and admin user management.',
      'Made long optimization runs stream partial plans from the optimizer through the BFF to the UI, so planners see each day as soon as it is solved.',
    ],
    result: 'Planners see each day of the plan as soon as it is solved instead of waiting for the whole run, and every request is authenticated and authorized at the API boundary.',
    stack: ['React', 'TypeScript', 'Python', 'FastAPI', 'AWS Lambda', 'AWS SAM', 'API Gateway', 'JWT', 'OpenAPI', 'Zod'],
    architecture:
      'Serverless microservices on AWS (SAM, Lambda, API Gateway) behind a backend-for-frontend. An auth service and a dual-mode API Gateway authorizer enforce role-based access at the API boundary. The React app and the FastAPI services share typed contracts (OpenAPI, Zod), and partial plans stream from the optimizer through the BFF to the UI.',
    internal: true,
  },
  {
    id: 'dlt-hiring',
    name: 'DLT Hiring & Career Tracker',
    org: 'Graduation project, sponsored by Datalentech',
    period: 'Jul 2025 – Aug 2026',
    facts: ['Live in production', '5-person team', 'Multi-tenant'],
    overview: 'An AI-driven, multi-tenant recruitment platform, now live in production. Built as my graduation project in a team of five.',
    contribution: [
      'Built candidate and recruiter features: AI-drafted job descriptions, application tracking, timed assessments, and business-case and interview management.',
      'Implemented per-tenant rate limiting with admin-approved increases (FastAPI, SQL migrations, admin UI).',
      'Built a tenant-admin console and recruiter views of skill graphs and LLM-graded answers.',
    ],
    result: 'The platform is live at app.career.datalentech.com and used by recruiters and candidates in production.',
    stack: ['React', 'FastAPI', 'AWS', 'SQL', 'LLMs'],
    demo: 'https://app.career.datalentech.com',
  },
  {
    id: 'smartenv',
    name: 'SmartEnv',
    org: 'Distributed Intelligent Campus IoT Environment, team project',
    period: 'Mar – May 2026',
    facts: ['200 rooms', '14 containers', '10 gateways'],
    overview: 'A distributed IoT environment for a simulated 200-room smart campus. I built phases 2 and 3 of the team project.',
    contribution: [
      'Wrote async Python room nodes with thermal physics, HVAC control and fault injection, speaking MQTT and CoAP.',
      'Deployed it as a 14-container Docker Compose stack: 10 Node-RED floor gateways with edge averaging, a HiveMQ broker with ACLs, and ThingsBoard on PostgreSQL with 200 provisioned devices.',
      'Secured the fleet with TLS, per-device MQTT credentials and CoAP DTLS-PSK; added SHA-256-signed OTA config updates, a digital twin with shadow state, and command latency audits.',
    ],
    result: 'A 200-room campus runs as one Docker Compose stack, every device authenticated, every configuration update signed, with a digital twin and latency audits.',
    stack: ['Python', 'asyncio', 'MQTT', 'CoAP', 'Docker Compose', 'Node-RED', 'HiveMQ', 'ThingsBoard', 'PostgreSQL'],
    architecture:
      'Room nodes publish over MQTT and CoAP to ten Node-RED floor gateways, which average at the edge and forward to a HiveMQ broker with ACLs. ThingsBoard on PostgreSQL holds the 200 provisioned devices, their digital twins and shadow state. Everything runs as 14 containers in Docker Compose.',
  },
  {
    id: 'circleconnect',
    name: 'CircleConnect',
    period: 'Mar – May 2025',
    overview: 'A microservices social platform with posts, stories, feeds and search.',
    contribution: [
      'Designed the microservices architecture, with Google OAuth2 and JWT authentication.',
      'Combined PostgreSQL/MySQL and MongoDB storage with Redis caching and Kafka/RabbitMQ messaging.',
    ],
    stack: ['Microservices', 'Google OAuth2', 'JWT', 'PostgreSQL', 'MySQL', 'MongoDB', 'Redis', 'Kafka', 'RabbitMQ'],
  },
  {
    id: 'anomaly',
    name: 'Anomaly Connection Detection',
    period: 'Mar – May 2025',
    facts: ['95.07% accuracy', '5 models tuned'],
    overview: 'A machine-learning pipeline that detects anomalous network connections in imbalanced, noisy data.',
    contribution: ['Tuned five models with GridSearchCV; Decision Tree and Random Forest reached the top accuracy of 95.07%.'],
    result: '95.07% accuracy from Decision Tree and Random Forest, the best of the five tuned models.',
    stack: ['Python', 'Scikit-learn', 'Pandas'],
  },
  // From the original brief, not on the resume yet. Hidden in production until it has an overview.
  { id: 'taskaya', name: 'Taskaya' },
]

export type Milestone = {
  id: string
  kind: 'Academic' | 'Professional'
  title: string
  place: string
  period?: string
  details?: string[]
}

export const experience: Milestone[] = [
  {
    id: 'datalentech',
    kind: 'Professional',
    title: 'Senior Software Engineer',
    place: 'Datalentech, Cairo',
    period: 'Jul 2025 – present',
    details: [
      'Features across the React/TypeScript frontend and FastAPI microservices of PAULA, a profit-optimization platform.',
      'The identity layer end to end: auth service on AWS Lambda, JWT, RBAC, a dual-mode API Gateway authorizer.',
      'Live streaming of partial plans from the optimizer to the UI.',
      'Moved the company and product websites onto Sanity CMS and built Remotion brand animations.',
    ],
  },
  {
    id: 'graduation',
    kind: 'Academic',
    title: 'Graduation project: DLT Hiring & Career Tracker',
    place: 'Zewail City, sponsored by Datalentech',
    period: 'Jul 2025 – Aug 2026',
    details: ['An AI-driven recruitment platform built in a team of five, now live in production.'],
  },
  {
    id: 'zewail',
    kind: 'Academic',
    title: 'B.Sc. Software Development',
    place: 'Zewail City University of Science and Technology, Giza',
    period: 'Oct 2022 – Aug 2026',
  },
]

export const skillShelves: { shelf: string; items: string[] }[] = [
  { shelf: 'Languages', items: ['TypeScript', 'JavaScript', 'Python', 'Java', 'C/C++', 'SQL', 'Go', 'Dart'] },
  { shelf: 'Frontend', items: ['React', 'Next.js', 'Vite', 'Tailwind CSS', 'shadcn/ui', 'TanStack Query', 'Recharts', 'Zod', 'Angular'] },
  { shelf: 'Backend', items: ['FastAPI', 'SQLAlchemy', 'Alembic', 'Node.js', 'Express', 'Spring Boot', 'Django', 'Flask', 'ASP.NET', 'Kafka', 'RabbitMQ'] },
  { shelf: 'Databases', items: ['PostgreSQL', 'MySQL', 'MongoDB', 'Redis'] },
  { shelf: 'Cloud & Infrastructure', items: ['AWS Lambda', 'AWS SAM', 'API Gateway', 'Docker', 'GitHub Actions'] },
  { shelf: 'Mobile', items: ['Flutter', 'Dart'] },
  { shelf: 'Testing & Tools', items: ['Vitest', 'React Testing Library', 'Pytest', 'Selenium'] },
  { shelf: 'Machine Learning', items: ['Pandas', 'NumPy', 'Scikit-learn', 'TensorFlow / Keras', 'TensorFlow Lite Micro'] },
  { shelf: 'Embedded & IoT', items: ['ESP32', 'FreeRTOS', 'AUTOSAR', 'MQTT', 'CoAP', 'Node-RED', 'ThingsBoard'] },
]

export type Achievement = { title: string; issuer?: string; year?: string; note?: string; link?: string }
export const achievements: Achievement[] = [
  {
    title: 'A graduation project that went live',
    issuer: 'Zewail City, sponsored by Datalentech',
    year: '2025 – 2026',
    note: 'DLT Hiring & Career Tracker, an AI-driven recruitment platform, is running in production.',
    link: 'https://app.career.datalentech.com',
  },
  {
    title: 'Senior Software Engineer while still a student',
    issuer: 'Datalentech',
    year: '2025',
    note: 'Started at Datalentech in July 2025, alongside the final year of my degree.',
  },
  { title: 'B.Sc. in Software Development', issuer: 'Zewail City University of Science and Technology', year: '2022 – 2026' },
  {
    title: 'Identity layer for a production platform',
    issuer: 'PAULA, Datalentech',
    note: 'JWT auth and RBAC on AWS Lambda, plus a dual-mode API Gateway authorizer, built end to end.',
  },
  {
    title: '95.07% accuracy on anomalous connections',
    issuer: 'Anomaly Connection Detection',
    year: '2025',
    note: 'Best of five tuned models (Decision Tree and Random Forest) on imbalanced, noisy network data.',
  },
]

export const contact = {
  email: 'musatafamuhhamed78@gmail.com',
  github: 'https://github.com/TevaTavo',
  linkedin: 'https://www.linkedin.com/in/mustafa-muhhamed-0b29782b7/' as string | undefined,
  location: profile.location,
}

export const socials: { label: string; href?: string; note: string }[] = [
  { label: 'GitHub', href: contact.github, note: 'Code, experiments and side projects' },
  { label: 'LinkedIn', href: contact.linkedin, note: 'Work history and the professional version of me' },
  { label: 'DLT Hiring & Career Tracker', href: 'https://app.career.datalentech.com', note: 'My graduation project, live' },
]

// The icons on the desktop and in the start menu, in order.
export const sectionMeta: Record<Exclude<Section, 'secret'>, { label: string; icon: string }> = {
  about: { label: 'About me', icon: 'person' },
  projects: { label: 'Projects', icon: 'folder' },
  experience: { label: 'Experience', icon: 'picture' },
  skills: { label: 'Skills', icon: 'books' },
  achievements: { label: 'Achievements', icon: 'trophy' },
  contact: { label: 'Contact', icon: 'mail' },
  socials: { label: 'Socials', icon: 'globe' },
  cv: { label: 'CV', icon: 'doc' },
}

export const sectionOrder = Object.keys(sectionMeta) as Exclude<Section, 'secret'>[]

// In production, drafts without an overview stay off the desktop.
export const visibleProjects = import.meta.env.DEV ? projects : projects.filter((p) => p.overview)
