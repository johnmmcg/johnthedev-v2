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
    alt: "John today, drawn with a black quiff, thin rose-gold hexagon glasses and a black tee.",
    lineup: {
      line: "I lead a squad of engineers and a designer, and I still build.",
    },
    gained: [
      "Experiment design",
      "Product scoping",
      "Working with legal, compliance and underwriting",
      "Claude Code",
    ],
    inUse: [
      "Project lead",
      "Mentoring engineers",
      "System design",
      "Design systems",
      "Cross-team launches",
      "Presenting",
      "Ruby on Rails",
      "Hotwire",
      "TypeScript",
      "React",
      "Tailwind CSS",
      "PostgreSQL",
    ],
    titles: ["Senior", "Senior II", "Tech Lead Manager"],
    professional: [
      "Tech lead for a squad of engineers and a designer, with regular 1:1s.",
      "Replaced several enrollment flows with one. It launched in late 2025.",
      "Led about 20 experiments, with metrics and limits agreed before each one.",
      "Wrote the sign-off every experiment has to pass before it ships.",
      "Work directly with VPs and attorneys outside my department, across legal, compliance and underwriting.",
      "Led the design of event-based analytics.",
      "A lead architect of the design system Greenlight's apps share. All four engineering teams use it.",
      "Built a sandbox where people who don't write code can try a partner's enrollment.",
      "Serve on call, and test fixes with a dry run before they touch production.",
    ],
    personal: [
      "Designed, built and launched unfurl, a free daily logic puzzle, in November 2026.",
    ],
    ai: "Claude Code arrived in February 2025. It's my go-to today, and I direct several agents at once.",
  },
  {
    key: "joined",
    year: "2024",
    field: "product",
    org: "Greenlight Rent",
    role: "Senior Software Engineer",
    when: "Joined July 2023",
    note: "It was called Rhino then.",
    alt: "John drawn with a neat dark quiff, thin gold glasses and a pale grey sweatshirt, smiling.",
    lineup: {
      line: "I was technical lead on a renters insurance launch, and lead front-end engineer on the component library.",
      field: "dev",
    },
    gained: ["Design systems", "Hotwire"],
    inUse: [
      "Mentoring engineers",
      "Project lead",
      "System design",
      "Cross-team launches",
      "Accessibility",
      "Ruby on Rails",
      "TypeScript",
      "React",
      "Tailwind CSS",
    ],
    professional: [
      "Came back to Rails, with five years of front-end work behind me.",
      "Technical lead on a renters insurance launch in 2024.",
      "Built secure, fast pages and the APIs behind them.",
      "Lead front-end engineer on the component library.",
      "Held its components to accessibility and design standards.",
      "Worked with design, product and compliance on what shipped.",
      "Gave feedback in code reviews and pushed for shared best practices.",
    ],
  },
  {
    key: "gap",
    year: "2023",
    field: "designer",
    org: "Six months to go deep",
    role: "After a layoff at Spotify",
    when: "January to July 2023",
    alt: "John drawn with long wild hair standing up, a full beard and a cream tee, grinning.",
    lineup: {
      role: "System design and full stack",
      line: "After a layoff at Spotify, I studied system design and built a full-stack news app in TypeScript.",
    },
    gained: ["System design", "Tailwind CSS", "tRPC", "Prisma"],
    inUse: ["Web design", "TypeScript", "React", "Next.js", "PostgreSQL"],
    personal: [
      "Studied system design in depth.",
      "Built a full-stack news app in TypeScript, with accounts, posting, voting and search.",
      "Moved React onto the server with Next.js, and wrote the API and database behind it.",
      "Built a small note-taking app to try out a new TypeScript stack.",
      "Set up sandboxes to test Next.js and Tailwind CSS.",
      "Reworked johnthedev.com with Astro, React and Tailwind CSS.",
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
    alt: "John drawn with wavy brown hair, large gold glasses, cream over-ear headphones and a green and cream striped rugby shirt.",
    lineup: {
      line: "I joined a new squad for podcasts and audiobooks, and worked on playback speed and the pop-out video player.",
    },
    gained: [
      "Setting product direction",
      "Working across departments",
      "Coaching junior engineers 1:1",
      "Next.js",
      "Shipping at global scale",
    ],
    inUse: ["TypeScript", "React", "Node.js", "GraphQL"],
    professional: [
      "Joined a new squad for podcasts and audiobooks.",
      "Worked on variable playback speed across devices.",
      "Worked on the pop-out video player for podcasts and audiobooks.",
      "Researched coming features, then wrote up and presented what was possible.",
      "Shipped to a codebase shared across platforms, in TypeScript, React, Next.js and GraphQL.",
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
    alt: "John drawn with a short brown crop, large gold glasses, a light scratchy blond beard and a navy tee, laughing.",
    lineup: {
      line: "My team and I moved a music streaming app to a new framework and design.",
    },
    gained: ["Cross-team launches", "Shipping at national scale"],
    inUse: ["TypeScript", "React", "Node.js"],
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
    alt: "John drawn with swept brown hair, silver glasses, a mustache and a grey hoodie.",
    lineup: {
      role: "Software Engineer",
      line: "I built reference apps for a real-time web chat SDK, and audited projects for accessibility.",
    },
    gained: [
      "WebRTC",
      "Accessibility",
      "TypeScript",
      "Redux",
      "GraphQL",
      "Electron",
    ],
    inUse: ["React", "Node.js"],
    professional: [
      "Built reference apps for a real-time web chat SDK.",
      "The front-end specialist on the team.",
      "Audited projects for accessibility and fixed what fell short.",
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
    role: "Full Stack Developer",
    when: "January 2018 to January 2019",
    alt: "John drawn in a charcoal beanie with a full brown beard, round glasses and an open shirt over a tee.",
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
    inUse: [],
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
    alt: "John drawn with messy brown hair, thin round glasses and a light blue button-down shirt.",
    lineup: {
      line: "I learned Rails and React. My final project won best website in the cohort.",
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
      "Algorithms",
      "Product design",
      "Branding",
    ],
    inUse: [],
    school: [
      "Learned the full stack: Ruby, JavaScript, HTML and CSS, then Rails and React.",
      "Learned to model data, with tables, relationships and migrations in PostgreSQL.",
      "Studied algorithms, and practiced on a run of small apps in Ruby, SQL and React.",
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
    role: "B.A. Media Studies and Production (Music Technology), summa cum laude",
    shortRole: "B.A. Media Studies and Production",
    when: "September 2013 to May 2017",
    note: "Minor in Philosophy & Religion.",
    alt: "John drawn with a long swept fringe, black browline glasses and a black ringer tee, laughing.",
    lineup: {
      role: "Media studies and music tech",
      line: "I wrote and released my own music, and built my own sites.",
    },
    gained: [
      "Music technology",
      "Media production",
      "Digital communications",
      "Presenting",
      "Website building",
      "WordPress",
      "DIY musician",
    ],
    inUse: [],
    school: [
      "Studied media production, with a focus on music technology.",
      "Built WordPress sites for class.",
      "Finished with a 3.94 GPA.",
    ],
    personal: [
      "Wrote, performed and released my own music.",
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
    says: "Learned at bootcamp in 2017. Back to it at Greenlight Rent, and I use it today.",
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
    name: "TypeScript",
    color: "var(--accent-lead)",
    used: ["comcast", "musicchoice", "spotify", "gap", "joined", "now"],
    says: "Every stop since Comcast.",
  },
  {
    name: "Tailwind CSS",
    color: "var(--accent-dev)",
    used: ["gap", "joined", "now"],
    says: "Went deep on it in 2023. I use it at Greenlight Rent today.",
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
    used: ["agency", "joined", "now"],
    says: "One website at MacGuyverTech, one launch in my first year at Greenlight Rent, a whole squad now.",
  },
  {
    name: "Accessibility",
    color: "var(--accent-coffee)",
    used: ["comcast", "joined"],
    says: "Audits at Comcast, then the component library at Greenlight Rent.",
  },
  {
    name: "Cross-team launches",
    color: "var(--accent-dev)",
    used: ["musicchoice", "joined", "now"],
    says: "Music Choice, then Greenlight Rent, where it now includes legal and underwriting.",
  },
  {
    name: "System design",
    color: "var(--accent-lead)",
    used: ["gap", "joined", "now"],
    says: "Studied in depth in 2023. Event-based analytics across Greenlight's apps now.",
  },
  {
    name: "Mentoring engineers",
    color: "var(--accent-product)",
    used: ["spotify", "joined", "now"],
    says: "1:1s with junior engineers at Spotify, regular 1:1s with my team now.",
  },
  {
    name: "Design systems",
    color: "var(--accent-coffee)",
    used: ["joined", "now"],
    says: "From the component library to a lead architect of the system Greenlight's apps share.",
  },
  {
    name: "Experiment design",
    color: "var(--accent-designer)",
    used: ["now"],
    says: "About 20 so far, all at Greenlight Rent.",
  },
  {
    name: "Product scoping",
    color: "var(--accent-dev)",
    used: ["now"],
    says: "The newest one. I share it with my manager.",
  },
];
