/* The words of the AI section's demo and skill lists. The tasks are made up. */

export const jstack = "https://github.com/johnmmcg/jstack";
const tstack = "https://github.com/t3dotgg/tstack";
export const skillPage = (name: string) => `${jstack}/tree/main/skills/${name}`;

/** Each piece of the plan is one small pull request for one agent, with the edge case it
    owns. `failing` is the agent whose edge case fails its test once.
    `risk` is why the change needs John's review before it merges. */
export const tasks = [
  {
    name: "Add a loading state",
    done: "Nothing jumps while the page loads.",
    leaveOut: "Redesigning the page.",
    pieces: [
      { job: "Hold the space", edge: "A small phone with large text" },
      { job: "Show it while the page waits", edge: "A load that never ends" },
      { job: "Test slow and fast loads", edge: "A load so fast it flashes" },
    ],
    failing: 1,
    risk: "every visitor loads this page",
  },
  {
    name: "Expire a document link",
    done: "An old link stops working, and says why.",
    leaveOut: "Links that renew themselves.",
    pieces: [
      {
        job: "Give every link an end time",
        edge: "Links that were already sent",
      },
      {
        job: "Explain why it stopped",
        edge: "Time runs out on an open page",
      },
      { job: "Test fresh and old links", edge: "It ends in another time zone" },
    ],
    failing: 2,
    risk: "it sets who can open a file",
  },
  {
    name: "Fix a date on a receipt",
    done: "The receipt shows the day the person paid.",
    leaveOut: "A new receipt design.",
    pieces: [
      { job: "Find and fix the date", edge: "A payment just before midnight" },
      { job: "Pin the bug with a test", edge: "The day the clocks change" },
      {
        job: "Check the other receipts",
        edge: "A refund, which has two dates",
      },
    ],
    failing: 0,
    risk: "receipts are payment records",
  },
];

interface Skill {
  name: string;
  does: string;
  /** It has a page in JStack. */
  open?: boolean;
}

/** The workflows John built. Each is one tab, and Skills.astro has a made-up chat for
    each. The words follow the skill files themselves, so read those before a rewrite. */
export const workflows: { id: string; claim: string; skills: Skill[] }[] = [
  {
    id: "conductor",
    claim: "One thread runs the work, and I only get the decisions.",
    skills: [
      {
        name: "conductor",
        open: true,
        does: "Briefs a background agent for each pull request, in its own git worktree, with three building at most. A ledger file tracks every piece. Finished branches get merged into one tree and tested together, so what passed is what lands. If a branch changes after its checks, the checks run again. Its rule: a wrong stop costs one tap, and a wrong merge costs a revert.",
      },
      {
        name: "gavel",
        open: true,
        does: "Settles whatever the code, the data, or the spec can answer. The rest comes to me as numbered questions with a recommendation.",
      },
    ],
  },
  {
    id: "verify",
    claim: "It has to work in the real app before I hear “done.”",
    skills: [
      {
        name: "verify",
        does: "Runs the change in a real browser and hands back screenshots, or a report for each test. On my own projects, it starts with a throwaway database and shows me the rows it wrote.",
      },
      {
        name: "figjam-review",
        does: "Puts screenshots from local and staging on a FigJam board, reads the designer's comments where they're pinned, makes the changes, and shoots the screens again.",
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
    id: "backburner",
    claim: "The small stuff gets done while I work on the big stuff.",
    skills: [
      {
        name: "backburner",
        does: "An engineer approves a plan of well-defined tasks, and background agents work through them one at a time. It searches an internal knowledge base while it plans, and a spending cap limits the bill.",
      },
    ],
  },
  {
    id: "dream",
    claim: "I shouldn't have to make the same correction twice.",
    skills: [
      {
        name: "dream",
        open: true,
        does: "Once a week it reads back over my recent chats and saved notes. A correction counts when it shows up in two or more chats, or when one mistake was expensive. A script strips the secrets out first. It treats those chats as a record and follows nothing written inside them. It checks every quote against the original, then proposes up to ten edits. Nothing changes until I say yes.",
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
        does: "Turns a few photos into one hand-drawn character, then keeps the face the same in every pose. It drew every picture of me on this site. I use Google AI Studio, and any image API key works.",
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
      { by: "Theo Browne", href: `${tstack}/tree/main/skills/catch-up` },
      {
        by: "Lauren Tan",
        href: "https://github.com/cursor/plugins/tree/main/pstack",
      },
    ],
    does: "Says where a piece of work stands, in 15 seconds.",
    mine: "I joined their two versions into one, and taught it to read docs and message threads.",
  },
  {
    name: "council",
    from: [{ by: "Theo Browne", href: `${tstack}/tree/main/skills/council` }],
    does: "Three models review a change in rounds until they all pass it.",
    mine: "Mine runs on Claude alone, with a different job for each model.",
  },
  {
    name: "code-review",
    from: [
      {
        by: "Matt Pocock",
        href: "https://github.com/mattpocock/skills/tree/main/skills/engineering/code-review",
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
        href: "https://github.com/mattpocock/skills/tree/main/skills/productivity/grilling",
      },
    ],
    does: "Questions a plan until it holds up.",
    mine: "My conductor runs it on anything big and foggy, before a build starts.",
  },
  {
    name: "unslop",
    from: [
      {
        by: "Lauren Tan",
        href: "https://github.com/cursor/plugins/tree/main/pstack/skills/unslop",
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
    mine: "The lead agent in my design-agency works with it.",
  },
];

export const tools = [
  { name: "Claude Code", href: "https://claude.com/product/claude-code" },
  { name: "Claude Duet", href: "https://claude.com/product/claude-duet" },
  { name: "T3 Code", href: "https://t3.codes" },
];
