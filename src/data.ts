// All personal content lives here — edit this file to update the site.

export const profile = {
  name: "Tisha Dharani",
  role: "Software Engineer",
  company: "STEMbotix",
  location: "Gandhinagar, Gujarat, India",
  email: "dharanitisha3@gmail.com",
  github: "https://github.com/tishaa34",
  linkedin: "https://www.linkedin.com/in/tisha-dharani-1a30b2306/",
  photo: "", // TODO: put a headshot in /public (e.g. /headshot.jpg) and set "./headshot.jpg"
  resume: "", // TODO: add a link to your resume PDF (e.g. /resume.pdf in /public)
  tagline: "I build and run the platforms that STEM classrooms depend on.",
};

export type Skill = { name: string; icon?: string; label?: string };

// `icon` = simple-icons export name. `label` = short text badge when no logo exists.
export const skills: Skill[] = [
  { name: "TypeScript", icon: "siTypescript" },
  { name: "JavaScript", icon: "siJavascript" },
  { name: "React", icon: "siReact" },
  { name: "Next.js", icon: "siNextdotjs" },
  { name: "Tailwind CSS", icon: "siTailwindcss" },
  { name: "NestJS", icon: "siNestjs" },
  { name: "Node.js", icon: "siNodedotjs" },
  { name: "Express", icon: "siExpress" },
  { name: "Fastify", icon: "siFastify" },
  { name: "Prisma", icon: "siPrisma" },
  { name: "PostgreSQL", icon: "siPostgresql" },
  { name: "MongoDB", icon: "siMongodb" },
  { name: "Redis", icon: "siRedis" },
  { name: "Keycloak", icon: "siKeycloak" },
  { name: "Docker", icon: "siDocker" },
  { name: "AWS ECS / Fargate", label: "ECS" },
  { name: "AWS RDS Aurora", label: "RDS" },
  { name: "AWS S3", label: "S3" },
  { name: "AWS EC2", label: "EC2" },
  { name: "Python", icon: "siPython" },
  { name: "pytest", icon: "siPytest" },
  { name: "Jest", icon: "siJest" },
  { name: "Postman", icon: "siPostman" },
  { name: "TensorFlow.js", icon: "siTensorflow" },
  { name: "MediaPipe", icon: "siMediapipe" },
  { name: "Zoho CRM", icon: "siZoho" },
  { name: "Git", icon: "siGit" },
];

export const currentlyLearning = "MCP servers";

export type Project = {
  title: string;
  kind: string; // e.g. "Professional | STEMbotix"
  summary: string;
  built: string[];
  hard: string[];
  stack: string[];
  stats?: string[];
  links?: { label: string; href: string }[];
  repo?: string; // GitHub repository URL, shows a "Repository" button
  accent: string;
};

export const projects: Project[] = [
  {
    title: "STEMbotix LMS",
    kind: "Professional | STEMbotix",
    summary:
      "A multi-school, multi-tenant learning platform used by students, instructors and institutes. I work across the product: features, QA, security verification and the AWS infrastructure it runs on.",
    stats: ["26,000+ students", "800+ institutes", "300 instructors", "2–3 releases / month"],
    built: [
      "A Program Manager role that runs several departments at once, with its own dashboard, permissions and audit log.",
      "Class-based courses: students get their class's courses, progress is tracked per class, and whole classes can be promoted at year end.",
      "A college training programme module: booking calendar, attendance, assessments, kit tracking and dashboards.",
      "Certificate templates with unique certificate IDs, and course tests with several questions, marks per answer and translations.",
      "Online-presence analytics per hierarchy (department → institute → instructor/student) with Excel and graph reports.",
      "Faster sign-in and dashboards: password hashing moved off Node's main thread, and dashboard data cached in Redis.",
      "Daily automated PostgreSQL backups to S3 and a staged dev → UAT → production release process.",
    ],
    hard: [
      "Changing who owns a course on a live system without students losing progress or courses they had paid for.",
      "Making sure each role only reaches its own departments, institutes and classes.",
      "Shipping 2–3 releases a month to a live multi-tenant system without breaking schools mid-term.",
      "Cutting the AWS bill: Savings Plans, VPC gateway endpoints instead of NAT traffic, and EC2 right-sizing.",
      "Writing pytest suites for the API so regressions are caught before UAT, not after.",
    ],
    stack: ["Next.js", "NestJS", "Prisma", "PostgreSQL", "Redis", "Jest", "AWS ECS Fargate", "RDS Aurora", "S3"],
    accent: "#0d9488",
  },
  {
    title: "Unified SSO on Keycloak",
    kind: "Professional | STEMbotix",
    summary:
      "One login for the LMS (PostgreSQL) and Blockzie (MongoDB), built with the STEMbotix team on a single Keycloak identity provider. I planned the migration and worked on the LMS side.",
    built: [
      "A seven-phase migration plan from two separate user stores to one identity provider.",
      "Keycloak accounts created and linked automatically when a user is added in the LMS.",
      "Account syncing moved out of the login request, so signing in no longer waits for it.",
    ],
    hard: [
      "Planning for existing bcrypt passwords to keep working after the move.",
      "Keeping each user's Keycloak ID stable so links from other systems don't break.",
      "Avoiding data loss from user-federation deletion behaviour during cut-over.",
    ],
    stack: ["Keycloak", "NestJS", "PostgreSQL", "MongoDB", "OIDC"],
    accent: "#7c3aed",
  },
  {
    title: "Blockzie JR",
    kind: "Professional | Solo build",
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
    links: [{ label: "Blockzie JR", href: "https://junior.blockzieai.com/" }],
    accent: "#ea580c",
  },
  {
    title: "DealFlow360",
    kind: "Hackathon | Odoo Hackathon 2026 — 3rd runner-up",
    summary:
      "A B2B sales-operations platform built with Parin for the Odoo Hackathon 2026, finishing as third runner-up. Each quotation carries its own discount policy, and the server decides who has to approve it.",
    built: [
      "Quotations that check every line against the customer's and category's discount limits, then route to a manager or finance.",
      "A customer portal for counter-offers, which sends a deal back for approval if the new terms break policy.",
      "One confirmation step that creates the order, invoice, subscription and warehouse allocation together.",
    ],
    hard: [
      "Keeping every pricing and approval decision on the server, so the browser can't bypass it.",
      "Scoping a full sales-ops product down to what could ship in a hackathon.",
      "Splitting work between two people without stepping on each other.",
    ],
    stack: ["React", "TypeScript", "Express", "Prisma", "PostgreSQL", "Docker", "Playwright"],
    links: [{ label: "DealFlow360", href: "https://dealflow360-app.onrender.com" }],
    repo: "https://github.com/tishaa34/odoo-hackathon-finale",
    accent: "#2563eb",
  },
  {
    title: "Cardluxe",
    kind: "Startup | In stealth",
    summary:
      "QR-code digital business cards for doctors and shops. A customer scans the code and the contact saves straight to their phone as a vCard.",
    built: [
      "The product end to end: card builder, QR codes, contact download, orders and an admin panel.",
      "Print-ready PDFs for physical cards, with Hindi and Gujarati text support.",
      "Card themes, including a premium \"Mocha edition\".",
    ],
    hard: [
      "Making the scan-to-save flow work smoothly on iOS Safari and Android.",
      "Launching lean: manual payments first, online checkout once demand is proven.",
    ],
    stack: ["React", "TypeScript", "Fastify", "PostgreSQL", "Docker", "Playwright"],
    links: [{ label: "cardluxe.in", href: "https://cardluxe.in" }],
    accent: "#046a38",
  },
  {
    title: "Zoho CRM integration",
    kind: "Professional | STEMbotix",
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
];

export const about = [
  "Hi, I'm Tisha, a software engineer at STEMbotix in Gandhinagar. We sell STEM kits to schools, and I build and run the software around them: the LMS, single sign-on, the visual programming tool kids use with the kits, and the AWS infrastructure underneath it all.",
  "My work sits where product meets operations. One week I'm building a new role into the LMS, the next I'm planning a Keycloak migration, writing pytest suites, verifying security on staging or trimming the AWS bill. I like owning a feature from the first conversation through release, and then keeping it healthy in production.",
  "Outside work I'm building Cardluxe, a QR-based digital business card. I work in English, Gujarati and Hindi.",
];
