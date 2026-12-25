import type { ImageMetadata } from "astro";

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
  lineup: { role?: string; line: string; field?: Field };
  /** Skills he picked up there, and ones he already had and used there. */
  gained: string[];
  inUse: string[];
  titles?: string[];
  school?: string[];
  professional?: string[];
  personal?: string[];
  ai?: string;
};

export const stops: Stop[] = [
  {
    key: "now",
    year: "Now",
    field: "lead",
    org: "Greenlight Rent",
    role: "Tech Lead Manager",
    scope: "Enrollment, Underwriting, & Claims",
    when: "December 2025 to today",
    alt: "John today, drawn with a black quiff, thin rose-gold hexagon glasses, and a black tee.",
    lineup: {
      line: "I run a team of three engineers and a designer. I plan and launch major new products, and I've helped grow enrollment.",
    },
    gained: [
      "Major product launches",
      "Enrollment growth",
      "Rapid A/B experiments",
      "Legal and compliance",
      "Claude Code",
    ],
    inUse: [
      "Project lead",
      "Mentoring engineers",
      "System design",
      "Design systems",
      "Cross-team launches",
      "Product scoping",
      "Accessibility",
      "Presenting",
      "Ruby on Rails",
      "Hotwire",
      "TypeScript",
      "React",
      "Tailwind CSS",
      "Astro",
      "PostgreSQL",
      "Datadog",
    ],
    titles: ["Senior", "Senior II", "Tech Lead Manager"],
    professional: [
      "Tech lead for a team of three engineers and a designer, with regular 1:1s.",
      "Architected and led the build of Greenlight Guarantee, a brand new product. I set its technical direction and laid the foundation its growth is built on.",
      "Plan and launch major new products and releases, from scoping to the staged rollout.",
      "Grow enrollment with simpler flows, a faster checkout, and steady A/B testing.",
      "Replaced several disparate invitation and enrollment flows with a single, unified flow.",
      "Lead A/B experiments from the first plan to the final call, with metrics and limits agreed before each one.",
      "Wrote the sign-off every experiment has to pass before it ships.",
      "Work directly with VPs and attorneys outside my department, across legal, compliance, and underwriting.",
      "Work with principal engineers on when AI can merge code: how PR risk is monitored, the auto-merge threshold, and the evidence each change needs.",
      "Led the design of event-based analytics.",
      "A lead architect of the design system Greenlight's apps share. All four engineering teams use it.",
      "Built an internal admin tool that simulates enrollment, so anyone in the company can safely and seamlessly test and demo all of Greenlight's products.",
      "Set the standard for monitoring vendors like PostHog and Iterable: one shared log format for every API response, a reusable Datadog template, and Slack alerts that say what went wrong, where, and what to do next.",
      "Serve on call, and test fixes with a dry run before they touch production.",
    ],
    personal: [
      "Designed, built, and launched unfurl, a free daily logic puzzle, in November 2026.",
    ],
    ai: "Claude Code arrived in February 2025. It's my go-to today, and I direct several agents at once.",
  },
  {
    key: "joined",
    year: "2024",
    field: "product",
    org: "Rhino",
    role: "Senior Software Engineer",
    when: "Joined July 2023",
    note: "Now Greenlight Rent.",
    alt: "John drawn with a neat dark quiff, thin gold glasses, and a pale grey sweatshirt, smiling.",
    lineup: {
      line: "I was technical lead on a renters insurance launch, and lead front-end engineer on the org's shared component library.",
      field: "dev",
    },
    gained: ["Hotwire"],
    inUse: [
      "Mentoring engineers",
      "Project lead",
      "System design",
      "Design systems",
      "Product scoping",
      "Cross-team launches",
      "Accessibility",
      "Ruby on Rails",
      "TypeScript",
      "React",
      "Tailwind CSS",
      "GitHub Copilot",
    ],
    professional: [
      "Came back to Rails, with five years of front-end work behind me.",
      "Technical lead on a renters insurance launch in 2024.",
      "Built secure, fast pages and the APIs behind them.",
      "Lead front-end engineer on the org's shared component library.",
      "Held its components to accessibility and design standards.",
      "Worked with design, product, and compliance on what shipped.",
      "Gave feedback in code reviews and pushed for shared best practices.",
    ],
    ai: "I adopted AI tools early, and I regularly present new ones, and what they can do, to the engineering department.",
  },
  {
    key: "gap",
    year: "2023",
    field: "designer",
    org: "Six months to go deep",
    shortOrg: "Self study",
    role: "After a layoff at Spotify",
    when: "February to July 2023",
    alt: "John drawn with long wild hair standing up, a full beard, and a cream tee, grinning.",
    lineup: {
      role: "System design and full stack",
      line: "After a layoff at Spotify, I interviewed a lot, studied system design, and built a full-stack news app in TypeScript.",
    },
    gained: ["Interviewing", "tRPC", "Prisma"],
    inUse: [
      "System design",
      "Web design",
      "TypeScript",
      "React",
      "Next.js",
      "Astro",
      "Tailwind CSS",
      "PostgreSQL",
    ],
    professional: [
      "Interviewed a lot. I applied to hundreds of companies and went through dozens of rounds.",
      "Prepared for them, system design included.",
      "Got several offers, and joined Rhino, now Greenlight Rent.",
    ],
    personal: [
      "Studied system design in depth.",
      "Built a full-stack news app in TypeScript, with accounts, posting, voting, and search.",
      "Moved React onto the server with Next.js, and wrote the API and database behind it.",
      "Built a small note-taking app to try out a new TypeScript stack.",
      "Set up sandboxes to test Next.js.",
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
      line: "I joined a new squad for podcasts and audiobooks, and worked on playback speed and the pop-out video player.",
    },
    gained: [
      "Setting product direction",
      "Product scoping",
      "System design",
      "Working across departments",
      "Coaching junior engineers 1:1",
      "Iconography",
      "Next.js",
      "GitHub Copilot",
      "Astro",
      "Tailwind CSS",
      "Shipping at global scale",
    ],
    inUse: [
      "Project lead",
      "Cross-team launches",
      "Design systems",
      "Accessibility",
      "TypeScript",
      "React",
      "Node.js",
      "GraphQL",
    ],
    professional: [
      "Joined a new squad for podcasts and audiobooks.",
      "Worked on variable playback speed across devices.",
      "Worked on the pop-out video player for podcasts and audiobooks.",
      "Researched coming features, then wrote up and presented what was possible.",
      "Shipped to a codebase shared across platforms, in TypeScript, React, Next.js, and GraphQL.",
    ],
    personal: [
      "Rebuilt johnthedev.com with Astro, React, and Tailwind CSS. It was my first time using Astro and Tailwind.",
    ],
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
    gained: ["Cross-team launches", "Shipping at national scale"],
    inUse: ["Project lead", "Design systems", "TypeScript", "React", "Node.js"],
    titles: ["Developer I", "Developer II"],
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
    gained: [
      "WebRTC",
      "Accessibility",
      "Design systems",
      "TypeScript",
      "Redux",
      "GraphQL",
      "Electron",
    ],
    inUse: ["Project lead", "React", "Node.js"],
    professional: [
      "Built reference apps for a real-time web chat SDK.",
      "Was the front-end specialist on the team.",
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
    gained: [
      "Project lead",
      "Web design",
      "Vue",
      "Node.js",
      "MySQL",
      "D3",
      "jQuery",
      "Webpack",
      "SCSS",
    ],
    inUse: ["JavaScript"],
    professional: [
      "Led the build of the company website, from design to code.",
      "Built live, filterable charts, and the APIs and tables behind the company's apps.",
      "Updated and fixed WordPress sites and online stores.",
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
    gained: [
      "Ruby",
      "Ruby on Rails",
      "JavaScript",
      "React",
      "HTML",
      "CSS",
      "PostgreSQL",
      "Data modeling",
      "Data structures and algorithms",
      "Product design",
      "Branding",
    ],
    inUse: [],
    school: [
      "Learned the foundations of programming, data structures and algorithms, and full-stack systems.",
      "Started with Ruby, JavaScript, HTML, and CSS, then moved on to Rails and React.",
      "Modeled data in PostgreSQL, with tables, relationships, and migrations.",
      "Practiced on a run of small apps in Ruby, SQL, and React.",
      "Designed and built Vital, a hydration tracking app, as my final project.",
      "Built it in Rails and React, designed for phones first, with charts.",
      "It won the award for best website in my cohort.",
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
    gained: [
      "Music technology",
      "Media production",
      "Communications",
      "Philosophy and religion",
      "Presenting",
      "Website building",
      "WordPress",
      "DIY musician",
    ],
    inUse: [],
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

/* What came along: a skill across the nine stops, oldest first. `used` lists the stops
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
  {
    name: "Claude Code",
    color: "var(--ink)",
    used: ["now"],
    says: "It arrived in February 2025, and it's my go-to today.",
  },
];

export const beyondCode: Thread[] = [
  {
    name: "Presenting",
    color: "var(--accent-designer)",
    used: ["temple", "now"],
    says: "Started at Temple. Town halls and a company workshop now.",
  },
  {
    name: "Project lead",
    color: "var(--accent-product)",
    used: ["agency", "comcast", "musicchoice", "spotify", "joined", "now"],
    says: "At every company since MacGuyverTech. A whole team now.",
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
    says: "Since Comcast. Now I'm a lead architect of the system Greenlight's apps share.",
  },
  {
    name: "Cross-team launches",
    color: "var(--accent-dev)",
    used: ["musicchoice", "spotify", "joined", "now"],
    says: "Since Music Choice. At Greenlight Rent it includes legal and underwriting.",
  },
  {
    name: "System design",
    color: "var(--accent-coffee)",
    used: ["spotify", "gap", "joined", "now"],
    says: "Since Spotify, and studied in depth in 2023. Event-based analytics across Greenlight's apps now.",
  },
  {
    name: "Mentoring engineers",
    color: "var(--accent-product)",
    used: ["spotify", "joined", "now"],
    says: "1:1s with junior engineers at Spotify, regular 1:1s with my team now.",
  },
  {
    name: "Product scoping",
    color: "var(--accent-dev)",
    used: ["spotify", "joined", "now"],
    says: "Since Spotify. Now I scope directly with product managers, upper management, the C-suite, and business teams.",
  },
  {
    name: "A/B experiments",
    color: "var(--accent-designer)",
    used: ["now"],
    says: "A regular part of how I ship at Greenlight Rent. PostHog is the tool I know best.",
  },
];
