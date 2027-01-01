import type { ImageMetadata } from "astro";
import { links } from "./site";

/* The résumé, newest first: nine stops. The homepage lineup and /resume both read this,
   so a job is written once. */

/** The color behind a portrait: a title's field, or a brand's own. */
type Field =
  | "dev"
  | "lead"
  | "product"
  | "designer"
  | "puzzle"
  | "coffee"
  | "spotify"
  | "temple";

export type Stop = {
  key: string;
  year: string;
  field: Field;
  org: string;
  /** For the narrow columns of the skills chart. */
  shortOrg?: string;
  role: string;
  /** For the narrow band on a phone, where the full one doesn't fit. */
  shortRole?: string;
  scope?: string;
  when: string;
  note?: string;
  alt: string;
  /** What the homepage says instead or as well. */
  lineup: {
    org?: string;
    role?: string;
    when?: string;
    line: string;
  };
  /** What he could do by the end that he couldn't before. A few, biggest first, and each
      one backed by a line of the job. */
  unlocked: string[];
  tools: string[];
  /** Titles held at the job, first to last, and when each one started. */
  titles?: { title: string; from?: string }[];
  school?: string[];
  professional?: string[];
  /** The rest of a long list, behind a button on screen. */
  more?: string[];
  /** These may hold a link. */
  personal?: string[];
  ai?: string;
};

export const stops: Stop[] = [
  {
    key: "now",
    year: "Now",
    field: "lead",
    org: "Greenlight Rent",
    role: "Technical Lead",
    scope: "Enrollment, Underwriting, and Claims",
    when: "December 2025 to today",
    note: "Squad lead from December 2025. Tech Lead Manager since November 2026.",
    alt: "John today, drawn with a black quiff, thin rose-gold hexagon glasses, and a black tee.",
    lineup: {
      when: "Squad lead from December 2025. Tech Lead Manager since November 2026.",
      line: "Greenlight Rent helps renters move into the home they want. My team works on enrollment, underwriting, and claims.",
    },
    unlocked: [
      "Leading a team",
      "Launching new products",
      "Running A/B experiments",
      "Working with legal & compliance",
      "Setting a department AI standard",
    ],
    tools: [
      "Claude Code",
      "T3 Code",
      "Ruby on Rails",
      "Hotwire",
      "TypeScript",
      "React",
      "Tailwind CSS",
      "Astro",
      "PostgreSQL",
      "Figma",
      "PostHog",
      "Datadog",
    ],
    titles: [
      { title: "Senior", from: "2023" },
      { title: "Senior II", from: "2024" },
      { title: "Squad lead", from: "2025" },
      { title: "Tech Lead Manager", from: "2026" },
    ],
    professional: [
      "Led engineering for the latest version of Greenlight Guarantee, an insurance product that stands in for a guarantor, so renters don't need a co-signer to move in. I designed its enrollment side, and built the part that matches each renter to underwriting rules the risk team sets.",
      "Unified how renters get their enrollment link, after pushing hard for it. Renters invited by hand and renters synced from a property's system became one kind of renter, with nearly the same screens. It made enrollment simpler to manage, and to teach.",
      "Authored my department's Human in the Loop standard, to get everyone aligned on where people should stay involved in the SDLC and where AI agents should take over. The CTO signed off.",
      "Plan and launch major new products with VPs and attorneys outside my department, across legal & compliance and underwriting, from scoping to the staged rollout.",
      "Lead a staff engineer and two senior engineers, and a designer's work with us. In regular 1:1s, I mentor each engineer on their work, their goals, and their career.",
    ],
    more: [
      "Designed one shared set of funnel events that works across two enrollment systems, each on its own stack. My team improved it, and built most of it.",
      "One of four core members who built the design system Greenlight's apps share, including a Rails wrapper that gives every API response the same shape.",
      "Built a staging tool that lets teammates demo and test the core enrollment flow without affecting real renters.",
      "Lead A/B experiments from the first plan to the final call. I wrote experiment-sign-off, an agent skill that makes the document my team agrees on before a test starts. I shared the first sign-off and shipped the first experiment with it, then handed it to my team, and they've used it for every experiment since.",
      "Led a performance project that made a checkout page load much faster on phones, mostly by doing less work before it appears. Also fixed a timing bug that kept a phone wallet from opening, and sped up a slow list page that property managers use.",
      "The staff engineer oversees claims with my support, while I focus on underwriting and enrollment. I plan features with the two senior engineers, then they own the work with my guidance. The designer ships some changes on their own with AI agents.",
      "Serve on call. I set up health checks for Iterable in Datadog, with a dashboard built to be copied and alerts to the team, then added alerts for more vendors. When emails fail, I resend them with scripts that start with a dry run.",
    ],
    personal: [
      `Made <a href="${links.unfurl}">unfurl</a>, a small puzzle for every morning. Tap a node, watch the chain unfurl, and turn the whole board one color.`,
      "Launched it in 2024 as node_shift, coded by hand, and relaunched it in November 2026. I design it, and direct the AI agents that write the code.",
      `Noticed my own score showing up late, questioned the first fix, and approved <a href="/unfurl/cold-start">a faster one</a>.`,
    ],
    ai: "Claude Code arrived in February 2025. It's my go-to today. I plan the work, hand each piece to its own agent, and get back only what needs my call.",
  },
  {
    key: "joined",
    year: "2023",
    field: "dev",
    org: "Rhino, now Greenlight Rent",
    shortOrg: "Rhino",
    role: "Senior Software Engineer II",
    when: "July 2023 to December 2025",
    note: "Senior from July 2023. Senior II from August 2024. Rhino rebranded to Greenlight Rent. Same company.",
    alt: "John drawn with a neat dark quiff, thin gold glasses, and a pale grey sweatshirt, smiling.",
    lineup: {
      when: "Senior from July 2023. Senior II from August 2024.",
      line: "I was technical lead on new insurance products: renters insurance and the two latest versions of Greenlight Guarantee, all still live today. I also led front-end work on a shared component library.",
    },
    unlocked: [
      "Technical lead on product launches",
      "Component library lead",
      "Presenting AI tools",
    ],
    tools: [
      "Ruby on Rails",
      "Hotwire",
      "TypeScript",
      "React",
      "Tailwind CSS",
      "GitHub Copilot",
    ],
    professional: [
      "Brought five years of front-end work back to Rails.",
      "Technical lead on renters insurance in 2024 and the two latest versions of Greenlight Guarantee, all still live today.",
      "Lead front-end engineer on the org's shared component library, separate from today's design system.",
      "Held its components to accessibility and design standards.",
      "Worked with design, product, and compliance on what shipped.",
    ],
    ai: "I adopted AI tools early, and I regularly present new ones, and what they can do, to the engineering department.",
  },
  {
    key: "gap",
    year: "2023",
    field: "designer",
    org: "Five months to go deep",
    shortOrg: "Self-study",
    role: "System design and full stack",
    when: "February to July 2023",
    note: "After a layoff at Spotify.",
    alt: "John drawn with long wild hair standing up, a full beard, and a cream tee, grinning.",
    lineup: {
      line: "After a layoff at Spotify, I studied system design, built a full-stack news app in TypeScript, and interviewed my way to several offers.",
    },
    unlocked: ["System design in depth", "Full-stack TypeScript"],
    tools: [
      "TypeScript",
      "React",
      "Next.js",
      "tRPC",
      "Prisma",
      "PostgreSQL",
      "Astro",
      "Tailwind CSS",
    ],
    professional: [
      "Interviewed widely, and prepared in depth, system design included.",
      "Got several offers, and joined Rhino, now Greenlight Rent.",
    ],
    personal: [
      "Studied system design in depth.",
      "Built a full-stack news app in TypeScript, with accounts, posting, voting, and search.",
      "Moved React onto the server with Next.js, and wrote the API and database behind it.",
      "Built a note-taking app to try out a new TypeScript stack.",
      "Kept building out the new johnthedev.com in Astro.",
    ],
  },
  {
    key: "spotify",
    year: "2022",
    field: "spotify",
    org: "Spotify",
    role: "Web Engineer II",
    when: "October 2022 to January 2023",
    note: "Desktop and Web Player team.",
    alt: "John drawn with wavy brown hair, large gold glasses, black over-ear headphones, and a green and cream striped rugby shirt.",
    lineup: {
      line: "I joined a new team for podcasts and audiobooks, and worked on playback speed and the pop-out video player.",
    },
    unlocked: [
      "Working across departments",
      "Presenting research",
      "Shipping to a shared codebase",
      "Iconography",
    ],
    tools: [
      "TypeScript",
      "React",
      "Next.js",
      "Node.js",
      "GraphQL",
      "GitHub Copilot",
      "Astro",
      "Tailwind CSS",
    ],
    professional: [
      "Joined a new team for podcasts and audiobooks.",
      "Worked on variable playback speed across devices.",
      "Worked on the pop-out video player for podcasts and audiobooks.",
      "Researched coming features, then wrote up and presented what was possible.",
      "Shipped to a codebase shared across platforms, in TypeScript, React, Next.js, and GraphQL.",
    ],
    personal: ["Rebuilt johnthedev.com with Astro, React, and Tailwind CSS."],
    ai: "ChatGPT came out on November 30, 2022, while I was here. I started using GitHub Copilot right away.",
  },
  {
    key: "musicchoice",
    year: "2021",
    field: "product",
    org: "Music Choice",
    role: "Application Developer",
    when: "January 2021 to October 2022",
    alt: "John drawn with a short brown crop, large gold glasses, a light scratchy blond beard, and a navy tee, laughing.",
    lineup: {
      line: "My team and I moved a music streaming app to a new framework and design.",
    },
    unlocked: [
      "Cross-team launches",
      "Shipping at national scale",
      "Moving an app to a new framework",
    ],
    tools: ["TypeScript", "React", "Node.js"],
    titles: [{ title: "Developer I" }, { title: "Developer II" }],
    professional: [
      "Moved a music streaming app to a new framework and design with my team.",
      "Built it from modular animated components.",
      "Tested and documented those components.",
      "Built internal tools for the business.",
      "Planned releases with several teams and shipped them on time.",
    ],
  },
  {
    key: "comcast",
    year: "2019",
    field: "puzzle",
    org: "Comcast",
    role: "Software Engineer, WebRTC Platform",
    when: "January 2019 to January 2021",
    alt: "John drawn with swept brown hair, silver glasses, a mustache, white AirPods, and a grey hoodie.",
    lineup: {
      role: "Software Engineer",
      line: "I built reference apps for a real-time web chat SDK, and audited projects for accessibility and design system standards.",
    },
    unlocked: ["Accessibility audits", "Design systems", "Real-time web chat"],
    tools: [
      "TypeScript",
      "React",
      "Redux",
      "GraphQL",
      "WebRTC",
      "Electron",
      "Node.js",
    ],
    professional: [
      "Built reference apps for a real-time web chat SDK.",
      "Front-end specialist on the team.",
      "Audited projects for accessibility and design system standards, and fixed what fell short.",
      "Worked with designers on layouts that could be built and that fit the brand.",
      "Explained technical choices to people outside engineering.",
      "Ran regular developer meetings to share knowledge.",
    ],
  },
  {
    key: "agency",
    year: "2018",
    field: "coffee",
    org: "MacGuyverTech",
    // It can break before "Tech".
    shortOrg: "MacGuyver\u200bTech",
    role: "Full Stack Developer",
    when: "January 2018 to January 2019",
    alt: "John drawn in a charcoal beanie with a full brown beard, round glasses, and an open shirt over a tee.",
    lineup: {
      line: "I led the build of the company website, from design to code.",
    },
    unlocked: ["Project lead", "Web design", "Interactive charts"],
    tools: [
      "JavaScript",
      "Vue",
      "Node.js",
      "MySQL",
      "D3",
      "jQuery",
      "Webpack",
      "SCSS",
    ],
    professional: [
      "Led the build of the company website, from design to code.",
      "Built live, filterable charts, and the APIs and tables behind the company's apps.",
      "Turned what clients needed into project plans, and kept them posted along the way.",
    ],
    personal: [
      "Built my first johnthedev.com, in Vue.",
      "Designed it myself, with animated sequences, and put it live on my own domain.",
    ],
  },
  {
    key: "bootcamp",
    year: "2017",
    field: "lead",
    org: "Launch Academy",
    role: "Full-stack bootcamp",
    when: "July to November 2017",
    alt: "John drawn with messy brown hair, thin round glasses, and a light blue button-down shirt.",
    lineup: {
      line: "I learned the foundations of programming and full-stack systems. My final project won best website in the cohort.",
    },
    unlocked: [
      "Data modeling",
      "Data structures and algorithms",
      "Product design",
    ],
    tools: [
      "Ruby",
      "Ruby on Rails",
      "JavaScript",
      "React",
      "PostgreSQL",
      "HTML",
      "CSS",
    ],
    school: [
      "Learned the foundations of programming, data structures and algorithms, and full-stack systems.",
      "Started with Ruby, JavaScript, HTML, and CSS, then moved on to Rails and React.",
      "Modeled data in PostgreSQL, with tables, relationships, and migrations.",
      "Designed and built Vital, a hydration tracking app in Rails and React, as my final project. It won the award for best website in my cohort.",
    ],
    personal: ["Animated an AeroPress coffee maker in CSS and jQuery."],
  },
  {
    key: "temple",
    year: "2013",
    field: "temple",
    org: "Temple University",
    shortOrg: "Temple",
    role: "B.A. Media Studies and Production (Music Technology), summa cum laude",
    shortRole: "B.A. Media Studies and Production",
    when: "September 2013 to May 2017",
    alt: "John drawn with a long swept fringe, black browline glasses, and a black ringer tee, laughing.",
    lineup: {
      role: "Media studies and music tech",
      line: "I studied communications, philosophy, and religion alongside music tech, and released my own music.",
    },
    unlocked: [
      "Presenting",
      "Communications",
      "Music technology",
      "Releasing my own music",
    ],
    tools: ["WordPress"],
    school: [
      "Got a liberal arts education alongside the technical one, in communications, philosophy, and religion.",
      "Studied media production, with a focus on music technology.",
      "Built WordPress sites for class.",
      "Finished with a 3.94 GPA and a Faculty Scholarship Award.",
    ],
    personal: [
      "Wrote, performed, and released my own music.",
      "Built my own sites with WordPress.",
    ],
  },
];

/** Each stop's address on /resume. */
export const stopId = (stop: Stop) => `y-${stop.key}`;

const portraits = import.meta.glob<{ default: ImageMetadata }>(
  "../assets/drawings/resume/*.webp",
  { eager: true },
);
export const portraitOf = (stop: Stop) =>
  portraits[`../assets/drawings/resume/${stop.key}.webp`].default;

const brands: Partial<Record<Field, string>> = {
  spotify: "--stop: #1ed760; --on-stop: #000",
  temple: "--stop: #9e1b34; --on-stop: #fff",
};
export const fieldStyle = (field: Field) =>
  brands[field] ?? `--stop: var(--field-${field}); --on-stop: var(--on-field)`;

/* What he kept building on: a skill across the nine stops, oldest first. `used` lists the stops
   that used it, and its line starts at the first one. */
export type Thread = {
  name: string;
  color: string;
  used: string[];
  says: string;
};

export const tech: Thread[] = [
  {
    name: "Ruby on Rails",
    color: "var(--accent-designer)",
    used: ["bootcamp", "joined", "now"],
    says: "Learned at bootcamp in 2017. Back to it at Rhino in 2023, and I use it today.",
  },
  {
    name: "JavaScript",
    color: "var(--accent-lead)",
    used: [
      "bootcamp",
      "agency",
      "comcast",
      "musicchoice",
      "spotify",
      "gap",
      "joined",
      "now",
    ],
    says: "My bread and butter. It's been my go-to language since bootcamp.",
  },
  {
    name: "React",
    color: "var(--accent-dev)",
    used: [
      "bootcamp",
      "comcast",
      "musicchoice",
      "spotify",
      "gap",
      "joined",
      "now",
    ],
    says: "Learned at bootcamp in 2017, and part of almost every job since.",
  },
  {
    name: "Tailwind CSS",
    color: "var(--accent-dev)",
    used: ["spotify", "gap", "joined", "now"],
    says: "Picked it up in 2022, rebuilding this site. I use it at Greenlight Rent today.",
  },
];

export const beyondCode: Thread[] = [
  {
    name: "Presenting",
    color: "var(--accent-designer)",
    used: ["temple", "spotify", "joined", "now"],
    says: "Started at Temple. Town halls and a company workshop now.",
  },
  {
    name: "Project lead",
    color: "var(--accent-product)",
    used: ["agency", "comcast", "musicchoice", "joined", "now"],
    says: "Leading projects since 2018. A whole team now.",
  },
  {
    name: "Accessibility",
    color: "var(--accent-coffee)",
    used: ["comcast", "spotify", "joined", "now"],
    says: "Started with audits at Comcast. Now it's part of the components Greenlight's apps share.",
  },
  {
    name: "Design systems",
    color: "var(--accent-lead)",
    used: ["comcast", "musicchoice", "spotify", "joined", "now"],
    says: "Since Comcast. I'm one of four core members who built the one Greenlight's apps share.",
  },
  {
    name: "Cross-team launches",
    color: "var(--accent-dev)",
    used: ["musicchoice", "spotify", "joined", "now"],
    says: "Since Music Choice. At Greenlight Rent it includes legal & compliance and underwriting.",
  },
  {
    name: "System design",
    color: "var(--accent-coffee)",
    used: ["spotify", "gap", "joined", "now"],
    says: "Since Spotify, and studied in depth in 2023. At Greenlight Rent, I designed one shared set of funnel events.",
  },
  {
    name: "Mentoring engineers",
    color: "var(--accent-product)",
    used: ["joined", "now"],
    says: "Since Rhino. Regular 1:1s with my team now.",
  },
  {
    name: "Product scoping",
    color: "var(--accent-dev)",
    used: ["spotify", "joined", "now"],
    says: "Since Spotify. Now I scope directly with product managers, upper management, the C-suite, and business teams.",
  },
];
