// All personal content lives here — edit this file to update the site.

export const profile = {
  name: "Tisha Dharani",
  role: "Software Engineer",
  company: "STEMbotix",
  location: "Gandhinagar, Gujarat, India",
  email: "tisha@stembotix.com", // TODO: swap for a personal email if you prefer
  github: "https://github.com/tishaa34",
  linkedin: "", // TODO: add your LinkedIn URL
  resume: "", // TODO: add a link to your resume PDF (e.g. /resume.pdf in /public)
  tagline: "I build and run the platforms that STEM classrooms depend on.",
};

export type Skill = { name: string; icon?: string; label?: string };

// `icon` = simple-icons export name. `label` = short text badge when no logo exists.
export const skills: Skill[] = [
  { name: "TypeScript", icon: "siTypescript" },
  { name: "JavaScript", icon: "siJavascript" },
  { name: "React", icon: "siReact" },
  { name: "NestJS", icon: "siNestjs" },
  { name: "Node.js", icon: "siNodedotjs" },
  { name: "Prisma", icon: "siPrisma" },
  { name: "PostgreSQL", icon: "siPostgresql" },
  { name: "MongoDB", icon: "siMongodb" },
  { name: "Redis", icon: "siRedis" },
  { name: "Keycloak", icon: "siKeycloak" },
  { name: "AWS ECS / Fargate", label: "ECS" },
  { name: "AWS RDS Aurora", label: "RDS" },
  { name: "AWS S3", label: "S3" },
  { name: "AWS EC2", label: "EC2" },
  { name: "Python", icon: "siPython" },
  { name: "pytest", icon: "siPytest" },
  { name: "Postman", icon: "siPostman" },
  { name: "TensorFlow.js", icon: "siTensorflow" },
  { name: "MediaPipe", icon: "siMediapipe" },
  { name: "Zoho CRM", icon: "siZoho" },
  { name: "Git", icon: "siGit" },
];

export const currentlyLearning = "Redis caching & MCP servers";

export type Project = {
  title: string;
  kind: string; // e.g. "Professional · STEMbotix"
  summary: string;
  built: string[];
  hard: string[];
  stack: string[];
  stats?: string[];
  links?: { label: string; href: string }[];
  accent: string;
};

export const projects: Project[] = [
  {
    title: "STEMbotix LMS",
    kind: "Professional · STEMbotix",
    summary:
      "A multi-school, multi-tenant learning platform used by students, instructors and institutes. I work across the product: features, QA, security verification and the AWS infrastructure it runs on.",
    stats: ["6,000+ students", "240 institutes", "2–3 releases / month"],
    built: [
      "Configurable role-based dashboards, multi-language support and custom certificate creation.",
      "Online-presence analytics per hierarchy (department → institute → instructor/student) with Excel and graph reports.",
      "Daily automated PostgreSQL backups to S3 and a staged dev → UAT → production release process.",
    ],
    hard: [
      "Shipping 2–3 releases a month to a live multi-tenant system without breaking schools mid-term.",
      "Cutting the AWS bill: Savings Plans, VPC gateway endpoints instead of NAT traffic, and EC2 right-sizing.",
      "Writing pytest suites for the API so regressions are caught before UAT, not after.",
    ],
    stack: ["NestJS", "Prisma", "PostgreSQL", "AWS ECS Fargate", "RDS Aurora", "S3"],
    accent: "#0d9488",
  },
  {
    title: "Unified SSO on Keycloak",
    kind: "Professional · STEMbotix",
    summary:
      "One login for the whole STEMbotix ecosystem. I consolidated identities from the LMS (PostgreSQL) and Blockzie (MongoDB) into a single Keycloak identity provider.",
    built: [
      "A seven-phase migration plan from two separate user stores to one IdP.",
      "Bulk native provisioning of existing users into Keycloak.",
      "SSO between the LMS and Blockzie, now live in production.",
    ],
    hard: [
      "Keeping existing passwords working: bcrypt hash compatibility through a custom Keycloak SPI.",
      "Preserving Keycloak `sub` UUIDs so downstream references never break.",
      "Avoiding data loss from user-federation deletion behaviour during cut-over.",
    ],
    stack: ["Keycloak", "Java SPI", "PostgreSQL", "MongoDB", "OIDC"],
    accent: "#7c3aed",
  },
  {
    title: "Blockzie JR",
    kind: "Professional · Solo build",
    summary:
      "A browser-native visual programming tool for kids. Drag blocks, plug in a STEMbotix kit over USB, and add camera-based AI — all with no backend at all.",
    built: [
      "Talking to hardware kits straight from the browser with the Web Serial API.",
      "On-device ML blocks using TensorFlow.js and MediaPipe — nothing leaves the student's machine.",
      "The whole tool, end to end, as the sole developer.",
    ],
    hard: [
      "Making serial communication reliable across browsers, cables and flaky classroom laptops.",
      "Running vision models in real time on low-end school hardware.",
      "Designing an interface simple enough for young students to use without help.",
    ],
    stack: ["JavaScript", "Web Serial API", "TensorFlow.js", "MediaPipe"],
    accent: "#ea580c",
  },
  {
    title: "DealFlow360",
    kind: "Hackathon · Odoo Hackathon 2026 — 3rd runner-up",
    summary:
      "A B2B sales-operations platform built with Parin during the Odoo Hackathon 2026, finishing as third runner-up.",
    built: [
      "An end-to-end flow for managing B2B deals from lead to close.",
      "A working, demo-ready product inside the hackathon time limit.",
    ],
    hard: [
      "Scoping a full sales-ops product down to what could ship in a hackathon.",
      "Splitting work between two people without stepping on each other.",
    ],
    stack: ["Full-stack", "B2B sales ops", "Team of two"], // TODO: replace with the actual tech stack
    accent: "#2563eb",
  },
  {
    title: "Cardluxe",
    kind: "Startup · In stealth",
    summary:
      "QR-code digital business cards for doctors and shops. A customer scans the code and the contact saves straight to their phone as a vCard.",
    built: [
      "The whole app myself, from QR generation to the .vcf download flow.",
      "Card themes, including a premium \"Mocha edition\".",
    ],
    hard: [
      "Making the scan-to-save flow work smoothly on iOS Safari and Android.",
      "Launching lean: manual payments first, online checkout once demand is proven.",
    ],
    stack: ["vCard", "QR codes", "Web"],
    links: [{ label: "cardluxe.in", href: "https://cardluxe.in" }],
    accent: "#046a38",
  },
  {
    title: "Zoho CRM integration",
    kind: "Professional · STEMbotix",
    summary:
      "Connected the LMS to Zoho CRM so school leads flow straight into the sales pipeline, as the first step of a lead-to-GST-invoice architecture.",
    built: [
      "Lead capture from the LMS into Zoho CRM.",
      "A multi-phase plan covering CRM, Books, Inventory and Razorpay reconciliation.",
    ],
    hard: [
      "Mapping LMS data cleanly onto CRM records the sales team actually uses.",
      "Planning payment reconciliation and WhatsApp notifications across systems.",
    ],
    stack: ["Zoho CRM", "REST APIs", "NestJS"],
    accent: "#dc2626",
  },
  {
    title: "DentBot",
    kind: "Freelance · AI chatbot",
    summary:
      "An AI chatbot demo website for a dental clinic in Gandhinagar, the first of a series of chatbot sites for local small businesses.",
    built: [
      "A clinic website with an embedded AI assistant for patient questions.",
      "Pitch material in English, Hinglish and Gujarati.",
    ],
    hard: ["Making the bot genuinely useful to patients, not just a novelty."],
    stack: ["AI / LLMs", "Web"],
    accent: "#0891b2",
  },
];

export const about = [
  "Hi, I'm Tisha, a software engineer at STEMbotix in Gandhinagar. We sell STEM kits to schools, and I build and run the software around them: the LMS, single sign-on, the visual programming tool kids use with the kits, and the AWS infrastructure underneath it all.",
  "My work sits where product meets operations. One week I'm designing a Keycloak migration, the next I'm writing pytest suites, verifying security on staging or trimming the AWS bill. I like owning a feature from the first conversation through release, and then keeping it healthy in production.",
  "Outside work I'm building Cardluxe, a QR-based digital business card, and AI chatbot sites for local businesses. I work in English, Gujarati and Hindi.",
];
