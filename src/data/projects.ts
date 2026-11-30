import { cyberscanDemoUrl } from './liveDemos'

// Text in [square brackets] is a placeholder the owner fills in later. It renders visibly
// through <RichText>. Never replace a placeholder with invented facts.

export type ProjectId = 'cyberscan' | 'websentry' | 'shopora' | 'webguard' | 'raven' | 'stellar'

export type CaseStudy = {
  problem: string[]
  built: string[]
  secured: string[]
  learned: string[]
}

export type Project = {
  id: ProjectId
  name: string
  fullName: string
  category: string
  role: string
  summary: string
  technologies: string[]
  features: string[]
  note: string
  visibility?: 'Private' | 'Public'
  repository?: string
  liveUrl?: string
  /** poster = the CyberScan feature; card = main work grid; lab = smaller "Also in the lab" row */
  tier: 'poster' | 'card' | 'lab'
  /** attack = styled in attack red (WebGuard) */
  tone?: 'attack'
  tagline?: string
  caseStudy: CaseStudy
}

const LEARNED_PLACEHOLDER = '[What I learned — your words]'

export const projects: Project[] = [
  {
    id: 'cyberscan',
    tier: 'poster',
    liveUrl: cyberscanDemoUrl,
    name: 'CyberScan',
    fullName: 'CyberScan — Web Vulnerability Assessment Platform',
    category: 'Security assessment',
    role: 'Solo Developer · AI-Assisted Development',
    summary:
      'A Python-based platform for authorized web security assessments. Explore potential vulnerabilities through automated checks, risk classification, and clear reporting.',
    technologies: [
      'Python',
      'Flask',
      'HTML',
      'CSS',
      'JavaScript',
      'Requests',
      'BeautifulSoup',
      'MongoDB (optional)',
    ],
    features: [
      'Quick, Full, and Authenticated scanning profiles',
      'OWASP-aligned checks and security configuration analysis',
      'HTTP security header inspection and SSL/TLS checks',
      'Potential XSS and SQL injection indicators',
      'Severity classification, risk scoring, and a findings dashboard',
      'Scan history, report generation, and comparison of previous and current findings',
    ],
    note: 'Built for authorized assessments. Findings indicate potential vulnerabilities and require validation; automated checks do not identify every vulnerability.',
    visibility: 'Private',
    caseStudy: {
      problem: [
        'Authorized web security assessments need checks that run the same way every time, a clear way to rank what was found, and a report someone can act on.',
      ],
      built: [
        'A solo Python / Flask platform, built in [CyberScan build time] with AI-assisted development.',
        'Quick, Full, and Authenticated scanning profiles.',
        'OWASP-aligned checks, HTTP security header inspection and SSL/TLS checks.',
        'Severity classification, risk scoring, a findings dashboard, scan history and report generation.',
      ],
      secured: [
        'Built for authorized assessments only.',
        'Findings are presented as potential vulnerabilities that require validation, never as confirmed exploits.',
        'The public demo runs on sample data.',
      ],
      learned: [LEARNED_PLACEHOLDER],
    },
  },
  {
    id: 'websentry',
    tier: 'card',
    name: 'WebSentry',
    fullName: 'WebSentry — Free Web Security Scanner',
    category: 'Security assessment',
    role: '[Your role on WebSentry]',
    summary: 'A new, free web security scanner in the style of Pentest-Tools, built with Python and Flask.',
    technologies: ['Python', 'Flask'],
    features: ['[WebSentry features — add when ready]'],
    note: 'A new project in active development. Details will be added as it grows.',
    caseStudy: {
      problem: ['[The problem WebSentry solves — your words]'],
      built: [
        'A free web security scanner in the style of Pentest-Tools.',
        'A Python / Flask application.',
      ],
      secured: ['[How WebSentry itself is secured — your words]'],
      learned: [LEARNED_PLACEHOLDER],
    },
  },
  {
    id: 'shopora',
    tier: 'card',
    name: 'Shopora',
    fullName: 'Shopora — Full-Stack E-Commerce & Delivery Management System',
    category: 'Full-stack development',
    role: 'Solo Full-Stack Developer',
    summary:
      'An independently built commerce demonstration connecting customer shopping, inventory, order processing, and delivery operations across web and Android applications.',
    technologies: [
      'React 19',
      'TypeScript',
      'Vite',
      'Node.js',
      'Express 5',
      'MongoDB',
      'Mongoose',
      'React Native',
      'Expo',
      'CSS',
    ],
    features: [
      'Customer, administrator, and driver roles',
      'Product, category, and inventory management',
      'Shopping cart, checkout, order history, and tracking',
      'Driver assignments and optional GPS tracking during deliveries',
      'Cash-on-delivery collection and reconciliation',
      'Session-based authentication, role-based authorization, and two-factor authentication',
      'CSRF protection, validation, and rate limiting',
      'A web application and a separate Android customer application sharing a backend',
    ],
    note: 'A demonstration project developed with AI-assisted workflows. Electronic payments are simulated. The public website is a frontend-only portfolio demo with fictional products, a guest bag, and simulated checkout. No real accounts, payments, deliveries, email, or GPS operations are available. Full-stack source and operational tools remain private; no production Android release is claimed.',
    visibility: 'Private',
    liveUrl: 'https://resonant-fudge-df3c7e.netlify.app/',
    caseStudy: {
      problem: [
        'A shop that delivers needs customers, inventory, orders and drivers to work from one system, on the web and on a phone.',
      ],
      built: [
        'Customer, administrator, and driver roles.',
        'Product, category, and inventory management; cart, checkout, order history, and tracking.',
        'Driver assignments, optional GPS tracking during deliveries, and cash-on-delivery reconciliation.',
        'A web application and a separate Android customer application sharing one backend.',
      ],
      secured: [
        'Session-based authentication with two-factor authentication.',
        'Role-based authorization separating customers, administrators, and drivers.',
        'CSRF protection, input validation, and rate limiting.',
      ],
      learned: [LEARNED_PLACEHOLDER],
    },
  },
  {
    id: 'webguard',
    tier: 'card',
    tone: 'attack',
    tagline: 'The bait was set.',
    name: 'WebGuard',
    fullName: 'WebGuard — OpenCanary Honeypot Capstone',
    category: 'Group capstone',
    role: 'Project Manager',
    summary:
      'A group cybersecurity capstone built around an OpenCanary honeypot: decoy services that should never be touched, so any interaction is a warning. My contribution centered on leading and coordinating the project.',
    technologies: ['OpenCanary', 'Honeypot', 'Project documentation'],
    features: [
      'Project leadership and team coordination',
      'Planning and documentation',
      'Understanding the honeypot system and its components',
    ],
    note: 'A collaborative capstone. My role was Project Manager; I do not claim to have individually programmed the entire system. Group-owned source and materials remain private.',
    visibility: 'Private',
    caseStudy: {
      problem: [
        'Attackers probe a network quietly. A honeypot turns that probing into an early warning, because nothing legitimate should ever touch it.',
      ],
      built: [
        'A group capstone built around an OpenCanary honeypot.',
        'My part as Project Manager: leading the team, planning the work, and keeping the documentation in order.',
      ],
      secured: ['[How the honeypot was deployed and isolated — your words]'],
      learned: [LEARNED_PLACEHOLDER],
    },
  },
  {
    id: 'raven',
    tier: 'lab',
    name: 'RAVEN',
    fullName: 'RAVEN — AI Real-Estate Assistant',
    category: 'AI assistant',
    role: '[Your role on RAVEN]',
    summary: 'An AI real-estate assistant built on Google Apps Script and Google Sheets.',
    technologies: ['Google Apps Script', 'Google Sheets'],
    features: ['[RAVEN features — add when ready]'],
    note: '[Context note — who RAVEN was built for and what can be shown publicly]',
    caseStudy: {
      problem: ['[The problem RAVEN solves — your words]'],
      built: ['An AI real-estate assistant on Google Apps Script and Google Sheets.'],
      secured: ['[How RAVEN handles data and access — your words]'],
      learned: [LEARNED_PLACEHOLDER],
    },
  },
  {
    id: 'stellar',
    tier: 'lab',
    name: 'Stellar / Soroban',
    fullName: 'Stellar / Soroban Blockchain Workshop Project',
    category: 'Training & exploration',
    role: 'Seminar Participant / Hands-on Developer',
    summary:
      'A guided technical seminar exploring decentralized application concepts, with a React bill-splitting interface, Rust smart contract examples, and blockchain transaction workflows.',
    technologies: ['React', 'TypeScript', 'Rust', 'Soroban SDK', 'Stellar Blockchain', 'Vite', 'Freighter Wallet'],
    features: [
      'React-based bill-splitting interface',
      'Rust smart contract examples using Soroban',
      'Wallet integration and transaction workflow examples',
      'Hands-on exploration of decentralized application concepts',
    ],
    note: 'Completed as a guided seminar activity. The frontend and contract examples are not presented as one verified, fully integrated application.',
    visibility: 'Public',
    repository: 'https://github.com/rangerdgreate/stellarproject2026',
    caseStudy: {
      problem: ['A guided seminar on building decentralized applications on Stellar with Soroban smart contracts.'],
      built: [
        'A React bill-splitting interface.',
        'Rust smart contract examples using the Soroban SDK.',
        'Wallet integration and transaction workflow examples with Freighter Wallet.',
      ],
      secured: ['[Security takeaways from the workshop — your words]'],
      learned: [LEARNED_PLACEHOLDER],
    },
  },
]

export const getProject = (id: string): Project | undefined => projects.find((project) => project.id === id)

export const isProjectId = (value: string): value is ProjectId => projects.some((project) => project.id === value)
