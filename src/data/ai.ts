/* The words of the AI section's demo and skill lists. */
import type { AgentKey } from "../components/share/art";

export const jstack = "https://github.com/johnmmcg/jstack";
const tstack = "https://github.com/t3dotgg/tstack";
/* These come with scripts, so their link opens the folder. The rest are one file each, and
   the link goes straight to it. */
const folders = ["dream", "character-art"];
export const skillPage = (name: string) =>
  folders.includes(name)
    ? `${jstack}/tree/main/skills/${name}`
    : `${jstack}/blob/main/skills/${name}/SKILL.md`;

const commit = (sha: string) =>
  `https://github.com/johnmmcg/johnthedev-v2/commit/${sha}`;

/** The run in the AI section's demo, one step at a time. It's real: Claude built the title
    and the scenes on December 24, 2026, from drawings John made with Gemini, and an OpenAI
    agent reviewed the title's flight on December 29. The commits hold what was built and
    fixed, and when, so check them before a rewrite. */
export const run = {
  agents: [
    {
      by: "claude",
      name: "Claude",
      job: "Code",
      did: "Built and refined",
    },
    {
      by: "openai",
      name: "OpenAI",
      job: "Review",
      did: "Reviewed and flagged",
    },
    { by: "gemini", name: "Gemini", job: "Drawings", did: "Drew the visuals" },
  ] satisfies { by: AgentKey; name: string; job: string; did: string }[],
  /** Work John turned down on his puzzle game and this page. Each point is HTML. */
  turnedDown: [
    {
      what: "Music that ran out of sync",
      points: [
        "An agent ran the sound and the notes on screen on separate timers.",
        "On my headphones, each note bounced before I heard it, so I sent it back.",
        `I instructed the agent to tie <a href="/#ai">the notes</a> to the audio clock, and adjust for the headphones’ delay.`,
        "In tests, the gap fell from about 230 milliseconds to 21 at most.",
      ],
      commit: commit("eef265e"),
    },
    {
      what: "A copy of my game",
      points: [
        "An agent built a copy of the board for this page.",
        `I turned the copy down, and instructed the agents to edit both projects and embed <a href="/#puzzle">the real game</a> in an iframe.`,
        "I also had them lock down unfurl to allow only johnthedev.com as an approved iframe embedder.",
        "Updates show up here on their own, and 170 KB of game assets stay out of this page’s bundle.",
      ],
      commit: commit("fbddf3d"),
    },
    {
      note: "And here's another example from my daily puzzle, unfurl:",
      what: "A longer timeout for slow scores",
      points: [
        "Scores took a while to load, so an agent raised a timeout instead of tackling the long wait.",
        "I turned that down, approved a fix for the cold starts, and asked for one request instead of several in a row.",
        "Performance tests proved it. Load times fell 72% for returning players, and follow-up fixes cut first visits on slow phones by 47%.",
        `In production, the slowest requests took <a href="/unfurl/cold-start">about 60%</a> less time.`,
      ],
    },
  ] as {
    note?: string;
    what: string;
    points: string[];
    /** Where the code is public. */
    commit?: string;
  }[],
  steps: {
    ask: {
      name: "The ask",
      line: "I asked for this site, built from a design I'd approved. Three AI agents took this part.",
      next: "Hand it to the agents",
    },
    build: {
      name: "The build",
      line: "Claude went first. It built the title and the header.",
      link: { text: "See the code on GitHub", href: commit("6307178") },
      next: "Get it reviewed",
    },
    review: {
      name: "The review",
      line: "An OpenAI agent tried to break it. On one big jump down the page, the title skipped its flight.",
      next: "Send it back",
    },
    fix: {
      name: "The fix",
      line: "Claude fixed it, and added a test for it. Now the title flies.",
      link: { text: "See the fix on GitHub", href: commit("c83f493") },
      next: "Draw the scenes",
    },
    scenes: {
      name: "The scenes",
      line: "Gemini drew all six scenes with me, and Claude built them.",
      link: { text: "See the scenes on GitHub", href: commit("a9f682e") },
      next: "See what I turned down",
    },
    call: {
      name: "My call",
      line: "I don't ship everything agents build. Here are three I turned down.",
      next: "See the result",
    },
    result: {
      name: "The result",
      line: "It's the first screen at the top of this page.",
      link: { text: "Go to the first screen", href: "/#top" },
      next: "Start over",
    },
  },
};

interface Skill {
  name: string;
  does: string;
  /** It has a page in JStack. */
  open?: boolean;
  /** Where else on the site it's shown at work. The text is HTML. */
  seen?: { text: string; href: string };
}

/** The workflows John built. Each is one tab, and Skills.astro has an example chat for
    each. The order pairs them off so a phone fits two to a row. The words follow the skill
    files themselves, so read those before a rewrite. */
export const workflows: { id: string; claim: string; skills: Skill[] }[] = [
  {
    id: "conductor",
    claim: "One thread runs the work, and brings me the decisions.",
    skills: [
      {
        name: "conductor",
        open: true,
        does: "Briefs a background agent for each pull request, with three building at most. A ledger file tracks every piece. Finished branches get merged into one tree and tested together, so what passed is what lands. If a branch changes after its checks, the checks run again. Its rule: a wrong stop costs one tap, and a wrong merge costs a revert.",
      },
      {
        name: "gavel",
        open: true,
        does: "Settles whatever the code, the data, or the spec can answer. The rest comes to me as numbered questions with a recommendation.",
      },
    ],
  },
  {
    id: "backburner",
    claim: "Small fixes get done instead of piling up.",
    skills: [
      {
        name: "backburner",
        does: "An engineer approves a plan of well-defined tasks, and background agents work through them one at a time. It searches an internal knowledge base while it plans, and a spending cap limits the bill.",
      },
    ],
  },
  {
    id: "verify",
    claim: "It has to work in the real app before I hear “done.”",
    skills: [
      {
        name: "verify",
        does: "Unit and feature tests are code that checks code, and they only catch what someone thought to test. With verify, an agent pretends to be a person: it goes through the whole flow in a real browser, then hands back screenshots or a report. It generates full test data for every scenario, then gives me links to each environment so I can see the changes and test them myself.",
      },
      {
        name: "figjam-review",
        open: true,
        does: "Puts screenshots from local and staging on a FigJam board, reads the designer's comments where they're pinned, makes the changes, and shoots the screens again.",
        seen: {
          text: "Check out a <span>/figjam-review</span> example",
          href: "/#design-review",
        },
      },
    ],
  },
  {
    id: "dream",
    claim: "My corrections turn into rules that stick.",
    skills: [
      {
        name: "dream",
        open: true,
        does: "Once a week it reads back over my recent chats and saved notes. A correction counts when it shows up in two or more chats, or when one mistake was expensive. A script strips the secrets out first. It treats those chats as a record and follows nothing written inside them. It checks every quote against the original, then proposes up to ten edits. Nothing changes until I say yes.",
      },
    ],
  },
  {
    id: "design-agency",
    claim: "I see three real directions before anyone builds one.",
    skills: [
      {
        name: "design-agency",
        open: true,
        does: "A lead agent draws three different ideas at real screen sizes, working from my design taste, written down as rules. A critic who starts fresh each round and about eight simulated users pick them apart. I choose one, and it refines that one for a few rounds.",
      },
    ],
  },
  {
    id: "character-art",
    claim: "And one that's just for fun.",
    skills: [
      {
        name: "character-art",
        open: true,
        does: "Turns a few photos into one hand-drawn character, then keeps the face the same in every pose. I made every picture of me on this site with Gemini, through Google AI Studio. Any image API key works.",
      },
    ],
  },
];

/** Skills that started with someone else. `mine` is what John changed, or where he uses
    it. */
export const borrowed = [
  {
    name: "catch-up",
    from: [
      {
        by: "Theo Browne",
        href: `${tstack}/blob/main/skills/catch-up/SKILL.md`,
      },
      {
        by: "Lauren Tan",
        href: "https://github.com/cursor/plugins/blob/main/pstack/skills/ketchup/SKILL.md",
      },
    ],
    does: "Says where a piece of work stands, in 15 seconds.",
    mine: "I joined their two versions into one, and taught it to read docs and message threads.",
  },
  {
    name: "council",
    from: [
      {
        by: "Theo Browne",
        href: `${tstack}/blob/main/skills/council/SKILL.md`,
      },
    ],
    does: "Three models review a change in rounds until they all pass it.",
    mine: "Mine gives each model its own job. It runs on Claude by default, and you can set it up with whatever agents you like.",
  },
  {
    name: "code-review",
    from: [
      {
        by: "Matt Pocock",
        href: "https://github.com/mattpocock/skills/blob/main/skills/engineering/code-review/SKILL.md",
      },
    ],
    does: "Reads a diff twice: once against the repo's standards, once against the spec.",
    mine: "I added a second look after fixes, and a closer one for money, sign-in, and data.",
  },
  {
    name: "grilling",
    from: [
      {
        by: "Matt Pocock",
        href: "https://github.com/mattpocock/skills/blob/main/skills/productivity/grilling/SKILL.md",
      },
    ],
    does: "Questions a plan until it holds up.",
    mine: "I use it to take a whole plan apart. My own ask-first skill is the short version.",
  },
  {
    name: "unslop",
    from: [
      {
        by: "Lauren Tan",
        href: "https://github.com/cursor/plugins/blob/main/pstack/skills/unslop/SKILL.md",
      },
    ],
    does: "Takes the AI habits out of writing.",
    mine: "I keep it on for everything.",
  },
  {
    name: "impeccable",
    from: [
      { by: "Paul Bakaus", href: "https://github.com/pbakaus/impeccable" },
    ],
    does: "Audits and polishes an interface.",
    mine: "I use it alongside my own design-agency skill.",
  },
];

export const tools = [
  { name: "Claude Code", href: "https://claude.com/product/claude-code" },
  { name: "Claude Duet", href: "https://claude.com/product/claude-duet" },
  { name: "T3 Code", href: "https://t3.codes" },
];
