/* The words of the AI section's demos and lists. The tasks and the review are made up. */

export const jstack = "https://github.com/johnmmcg/jstack";

/** `jobs` is one small pull request per agent. `failing` is the agent whose tests fail once. */
export const tasks = [
  {
    name: "Add a loading state",
    jobs: [
      "Loading state that holds its space",
      "Show it while the page waits",
      "Tests for slow and fast loads",
    ],
    failing: 1,
  },
  {
    name: "Expire a document link",
    jobs: [
      "Give every link an end time",
      "A clear message for old links",
      "Tests for fresh and old links",
    ],
    failing: 2,
  },
  {
    name: "Fix a date on a receipt",
    jobs: [
      "Find and fix the wrong date",
      "A test that pins the bug",
      "Check the other receipts",
    ],
    failing: 0,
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

export const skills = [
  {
    name: "conductor",
    does: "Runs one main thread that hands work to other agents, tracks it and gates merges.",
    saves: "keeping the list of open work in my head.",
  },
  {
    name: "gavel",
    does: "Ends a piece of work with the decisions only I can make, numbered, each with a recommendation.",
    saves: "hunting through a long reply for the part that needs me.",
  },
  {
    name: "design-agency",
    does: "Draws three directions, runs a critic, takes my pick, then refines it.",
    saves: "settling for the first idea.",
  },
  {
    name: "character-art",
    does: "Draws one consistent character with an image model. Every drawing on this site came from it, picked and corrected by me over many rounds.",
    saves: "a different face in every drawing.",
  },
  {
    name: "dream",
    does: "Reads back over old chats, finds corrections that repeat, and proposes edits to my notes.",
    saves: "giving the same correction twice.",
  },
  {
    name: "address-review",
    does: "Works through review comments, fixes them and replies.",
    saves: "the back and forth on small fixes.",
  },
  {
    name: "doc-pages",
    does: "Turns a plan into a page a mixed audience can read.",
    saves: "writing the same plan twice for two audiences.",
  },
];

export const moreAboutSkills = [
  {
    name: "Written at work",
    text: "Handing work to background agents with a spending cap. The sign-off every experiment goes through.",
  },
  {
    name: "From other people",
    text: "unslop and the T3 stack skills. I use them. I didn't write them.",
  },
  {
    name: "Tools around them",
    text: "Claude Code first. Also T3 Code, Cursor, GitHub, Linear and Context7.",
  },
];

export const personDecides = [
  { what: "What merges.", how: "Nothing merges until I say so." },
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
