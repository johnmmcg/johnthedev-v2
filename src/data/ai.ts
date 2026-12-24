/* The words of the AI section's demos and lists. The tasks and the review are made up. */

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

/** What the designer can say about the made-up screen, and the commit that answers it. */
export const comments = [
  { about: "the heading", says: "Heading is easy to miss.", commit: "4e1c9a2" },
  {
    about: "the coverage amounts",
    says: "Amounts are hard to tap.",
    commit: "b07d35f",
  },
  { about: "the button", says: "Button looks turned off.", commit: "9f62e18" },
];

interface Skill {
  name: string;
  /** What kind of thing it is. */
  is: string[];
  does: string;
  saves: string;
  /** Whose idea or work it started from, as HTML. */
  credit?: string;
}

export const skillTypes: { type: string; skills: Skill[] }[] = [
  {
    type: "Presets",
    skills: [
      {
        name: "john-mode",
        is: ["Preset", "Writing style"],
        does: "My working rules for a whole chat: short replies, a loud warning before anything live, and proof before “done”.",
        saves: "explaining how I like to work in every new chat.",
      },
      {
        name: "johns-eye",
        is: ["Preset", "Agent instructions"],
        does: "My design taste, written down as rules, and a critic that checks the work against them.",
        saves: "giving the same design note twice.",
      },
    ],
  },
  {
    type: "Workflows",
    skills: [
      {
        name: "conductor",
        is: ["Workflow", "Agent swarm"],
        does: "Runs one main thread that plans with me, hands each piece to its own agent, tracks them all, and gates merges.",
        saves: "keeping the list of open work in my head.",
      },
      {
        name: "gavel",
        is: ["Workflow"],
        does: "Ends a piece of work with the decisions only I can make, numbered, each with a recommendation.",
        saves: "hunting through a long reply for the part that needs me.",
      },
      {
        name: "design-agency",
        is: ["Workflow", "Mockups", "Agent swarm"],
        does: "Draws three directions, runs a critic, takes my pick, then refines it.",
        saves: "settling for the first idea.",
      },
      {
        name: "catch-up",
        is: ["Workflow"],
        does: "Tells me where a thread, a pull request, or a doc stands, short enough to read in 15 seconds. Old work also gets a call: drop it, or keep going.",
        saves: "rereading a week of messages to find where I left off.",
        credit: `Extended from <a href="${tstack}">tstack</a> for my own needs.`,
      },
      {
        name: "address-review",
        is: ["Workflow"],
        does: "Works through review comments, fixes them, and replies.",
        saves: "the back and forth on small fixes.",
      },
      {
        name: "backburner",
        is: ["Workflow", "Agent swarm"],
        does: "Lets any engineer hand a well-defined task to background agents, with a spending cap.",
        saves: "leaving small, clear tasks until someone has a free hour.",
      },
      {
        name: "experiment-sign-off",
        is: ["Workflow"],
        does: "Walks an experiment through its sign-off. Every experiment has to pass before it ships.",
        saves: "finding the gap in an experiment after it ships.",
      },
    ],
  },
  {
    type: "Makers",
    skills: [
      {
        name: "character-art",
        is: ["Image maker"],
        does: "Draws one consistent character in any pose. I use Google AI Studio for the images, and any image API key can be plugged in. Every drawing of me on this site came from it, picked and corrected over many rounds.",
        saves: "correcting a different face in every drawing.",
      },
      {
        name: "doc-pages",
        is: ["Artifact maker"],
        does: "Turns a plan into a page a mixed audience can read.",
        saves: "writing the same plan twice for two audiences.",
      },
      {
        name: "review-pls",
        is: ["Message maker"],
        does: "Drafts the message that asks my team to review a set of pull requests. I read it, then post it.",
        saves: "collecting links and titles by hand.",
      },
    ],
  },
  {
    type: "Routines",
    skills: [
      {
        name: "dream",
        is: ["Scheduled routine"],
        does: "Reads back over old chats, finds corrections that repeat, and proposes edits to my notes.",
        saves: "giving the same correction twice.",
        credit: `The idea came from Lamis Mukta’s talk, <a href="https://www.youtube.com/watch?v=tTcxVv8HHNw">Learning while you sleep</a>.`,
      },
      {
        name: "todo",
        is: ["Routine"],
        does: "Builds my checklist for the day from my calendar, pull requests, tickets, and messages, then keeps it current.",
        saves: "piecing the day together from five different apps.",
      },
    ],
  },
];

export const tools = [
  { name: "Claude Code", href: "https://claude.com/product/claude-code" },
  { name: "Claude Duet", href: "https://claude.com/product/claude-duet" },
  { name: "T3 Code", href: "https://t3.codes" },
];

/** Skill sets other people wrote, and what I reach for in each. */
export const borrowed = [
  {
    name: "pstack",
    by: "poteto",
    href: "https://github.com/cursor/plugins/tree/main/pstack",
    uses: "Its unslop skill takes the AI habits out of writing.",
  },
  {
    name: "tstack",
    by: "Theo Browne",
    href: tstack,
    uses: "Its council skill has three models review the same work.",
  },
  {
    name: "skills",
    by: "Matt Pocock",
    href: "https://github.com/mattpocock/skills",
    uses: "The grilling skill questions a plan until it holds up.",
  },
  {
    name: "impeccable",
    by: "Paul Bakaus",
    href: "https://github.com/pbakaus/impeccable",
    uses: "Audits and polishes an interface.",
  },
];

export const personDecides = [
  {
    what: "What merges.",
    how: "AI scores the risk of each code change. Below my threshold, it merges on its own. Above it, I get an alert to review it, with the reason.",
  },
  {
    what: "What goes live.",
    how: "An agent may draft a change to live settings. A person publishes it.",
  },
  {
    what: "What gets said.",
    how: "Review comments go past me before they are posted.",
  },
  {
    what: "What data is used.",
    how: "Test data must look real, and real personal data stays out.",
  },
];
