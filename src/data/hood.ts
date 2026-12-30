/* The words and the made-up numbers of "Under the hood". */
import type { TitleId } from "./site";

export type PartId =
  "analytics" | "checkout" | "on-call" | "staging" | "design-system" | "unfurl";

/** The tab reads `tab` and then `more`. On a phone or a tablet `more` is only spoken. */
export const parts: {
  id: PartId;
  tab: string;
  more?: string;
  tone: TitleId;
  name: string;
  claim: string;
  /** HTML, so a fact can hold a link. */
  facts: string[];
  tools: string;
}[] = [
  {
    id: "unfurl",
    tab: "unfurl",
    tone: "puzzle",
    name: "unfurl",
    claim: "A game I invented, live for anyone to play.",
    facts: [
      "A small puzzle for every morning. Tap a node, watch the chain unfurl, and turn the whole board one color.",
      `I came up with it in 2024, after a lesson on recursion in ThePrimeagen’s <a href="https://frontendmasters.com/courses/algorithms/">algorithms course</a> on Frontend Masters. I worked out the mechanics and the design, coded it all by hand, and launched it as node_shift.`,
      "In late 2026 I came back to it and relaunched it as unfurl, all built with Claude and T3 Code. Tests check every release.",
      "The board is plain TypeScript with no UI framework. Scripts load only from the game’s own domain, and each inline one is allowed by its hash.",
      `One day my own score showed up late. The slowest requests, the cold starts, took 5 to 6 seconds. After the fix, the worst one in three days took 2.04. <a href="/unfurl/cold-start">How it got faster</a>`,
      "For the math, I sent agents to look for proofs and discoveries in the mechanics I invented. Six of them are on these cards.",
    ],
    tools: "TypeScript, Astro, Drizzle, Turso, Better Auth",
  },
  {
    id: "design-system",
    tab: "Design",
    more: "system",
    tone: "lead",
    name: "Design system",
    claim: "I’m one of four core members who built Greenlight’s design system.",
    facts: [
      "I work on it with the Head of Design. This combobox is one piece of it, a text input that suggests answers as you type.",
      "Suggestions come from an API. Calls are debounced, and it works fully by keyboard and screen reader.",
      "A reusable Rails wrapper gives every API response the same shape.",
      "The styles use abstract tokens, so a theme swaps in without touching the component.",
    ],
    tools: "Stencil web components, Ruby on Rails",
  },
  {
    id: "on-call",
    tab: "On call",
    tone: "product",
    name: "On call",
    claim: "When emails fail to send, I resend them safely.",
    facts: [
      "Greenlight’s emails go out through Iterable, the main tool I use for this.",
      "I serve on call, and I lead the response when something breaks.",
      "Before a resend in production, I check that every email still applies.",
      "Every script starts with a dry run, before anything is sent.",
      "I set up health checks for Iterable in Datadog, with a dashboard built to be copied and alerts to the team, then added alerts for more vendors.",
    ],
    tools: "Iterable, Datadog, Sentry, Rollbar",
  },
  {
    id: "analytics",
    tab: "Analytics",
    tone: "designer",
    name: "Analytics",
    claim: "One set of funnel events, for two systems on different stacks.",
    facts: [
      "A funnel event marks each step a renter takes, from the first page to the last.",
      "There were two enrollment systems, each on its own stack. I designed a layer of events that sits above both, so the same step counts the same way in either one.",
      "My team weighed three ways to send them, and picked the job queue already in place.",
      "Teammates made the design better, and built most of it.",
    ],
    tools: "Ruby on Rails, PostgreSQL",
  },
  {
    id: "checkout",
    tab: "Checkout",
    tone: "dev",
    name: "Performance",
    claim:
      "I led a project that made a checkout page load much faster on phones.",
    facts: [
      "I looked at everything the page was asking for, and found it was making some requests twice. I cut the repeats.",
      "Then I made sure it asks only for what it needs, when it needs it.",
      "Removed scripts that blocked the page.",
      "Cached and compressed assets, and added loading states that don’t jump.",
    ],
    tools: "Datadog, Ruby on Rails, Hotwire",
  },
  {
    id: "staging",
    tab: "Staging",
    tone: "designer",
    name: "Staging tool",
    claim: "Teammates can demo enrollment with no real renters involved.",
    facts: [
      "I built an internal tool that runs the core enrollment flow with test renters.",
      "It’s for demos, training, and testing, with no code to write.",
      "It lives in staging, and guardrails keep it away from shared data.",
    ],
    tools: "Ruby on Rails, Hotwire",
  },
];

/* ---------- staging tool: how a made-up renter arrives, and where they start ---------- */

export const testArrivals = {
  invited: { name: "Invited by hand", as: "invited by hand" },
  synced: { name: "Synced", as: "synced from a property’s system" },
};
export type TestArrival = keyof typeof testArrivals;
export const testSteps = { details: "Details", plan: "Plan", pay: "Pay" };
export type TestStep = keyof typeof testSteps;

/* ---------- checkout: a page load, and four ways to speed it up ---------- */

export const fixes = {
  dedupe: "Cut the repeated calls",
  defer: "Load the library script later",
  // The hidden mark keeps the hyphen from ending a line.
  lazy: "Lazy load below-\u2060fold images",
  cache: "Cache and compress",
};
export type Fix = keyof typeof fixes;

const does: Record<Fix, string> = {
  dedupe: "2 repeated calls cut.",
  defer: "The library script loads after the page shows.",
  lazy: "Images below the fold wait their turn.",
  cache: "Assets come back smaller, or from the cache.",
};
/** What the switches that are on have done, short of all four. */
export const faster = (on: Fix[]) =>
  `${on.map((fix) => does[fix]).join(" ")} People get their pages faster.`;

export const loads = {
  page: { name: "Page", look: "asset" },
  styles: { name: "Styles", look: "asset" },
  script: { name: "Necessary script", look: "asset" },
  library: { name: "Library script", look: "script" },
  a: { name: "Vendor A", look: "vendor" },
  aAgain: { name: "A, again", look: "vendor" },
  b: { name: "Vendor B", look: "vendor" },
  bAgain: { name: "B, again", look: "vendor" },
  above: { name: "Above-fold images", look: "asset" },
  below: { name: "Below-fold images", look: "asset" },
};
export type Load = keyof typeof loads;

/** When each part of the page loads, and when the page is ready, in made-up units. */
export function timeline(on: Record<Fix, boolean>) {
  // Until they wait, the images below the fold share the connection and slow the rest.
  const slow = on.lazy ? 0 : 2;
  const styles = (on.cache ? 5 : 10) + slow;
  const script = (on.cache ? 6 : 9) + slow;
  const library = (on.cache ? 18 : 28) + slow * 2;
  const above = (on.cache ? 9 : 14) + slow;
  const below = on.cache ? 20 : 30;
  const page = 12;
  const vendorA = 14;
  const vendorB = 12;

  const styled = page + styles;
  const unblocked = Math.max(
    styled,
    page + script,
    on.defer ? 0 : page + library,
  );
  const calls = on.dedupe ? 1 : 2;
  const ready = Math.max(
    unblocked + vendorA * calls,
    unblocked + vendorB * calls,
    styled + above,
    on.lazy ? 0 : styled + below,
  );
  const later = ready + 2;

  const bars: Record<Load, { from: number; takes: number }> = {
    page: { from: 0, takes: page },
    styles: { from: page, takes: styles },
    script: { from: page, takes: script },
    library: { from: on.defer ? later : page, takes: library },
    a: { from: unblocked, takes: vendorA },
    aAgain: { from: unblocked + vendorA, takes: vendorA },
    b: { from: unblocked, takes: vendorB },
    bAgain: { from: unblocked + vendorB, takes: vendorB },
    above: { from: styled, takes: above },
    below: { from: on.lazy ? later : styled, takes: below },
  };
  return { ready, bars };
}

/* ---------- on call: four stuck emails, and the steps before a resend ---------- */

export const emails = [
  { name: "Rent reminder", check: "Still applies" },
  { name: "Late notice", check: "Already paid", held: true },
  { name: "Lease to sign", check: "Still applies" },
  { name: "Receipt", check: "Still applies" },
];
export const stages = ["Alert", "Check", "Local", "Staging", "Prod"];
export const followUp = ["What happened", "What changed", "What to watch"];

/** `stage` is how far along `stages` it is, `button` what the step button reads. */
export const callSteps = {
  alert: {
    stage: 0,
    button: "Check each one",
    say: "An alert fires. Too many sends are failing, and 4 emails are stuck.",
    why: "First, check that each email still applies. Things change while an email is stuck.",
  },
  checked: {
    stage: 1,
    button: "Dry run in local",
    say: "3 still apply. The late notice is held back, because that rent is paid now.",
    why: "Resend in prod stays off until the script has run in local and in staging.",
  },
  dry: {
    stage: 2,
    button: "Full run in local",
    say: "Dry run in local. It lists the 3 emails it would resend, and sends nothing.",
    why: "The list matches the check. Next, run it for real in local.",
  },
  local: {
    stage: 2,
    button: "Run in staging",
    say: "Full run in local, start to finish. 3 resent, 1 held back. No real inboxes.",
    why: "It works in local. Staging is next, then prod.",
  },
  staging: {
    stage: 3,
    button: "Staging done",
    say: "Same script in staging, same result. Still no real inboxes.",
    why: "Local and staging agree, so prod is on. It checks each email once more as it sends.",
  },
  resent: {
    stage: 4,
    button: "Start over",
    say: "Resent the 3 emails that still apply. The late notice never went out.",
    why: "Resent, once each. The follow-up comes next.",
  },
  done: {
    stage: 4,
    button: "Start over",
    say: "Resent the 3 emails that still apply. The late notice never went out.",
    why: "Follow-up written: what happened, what changed, what to watch.",
  },
};
export type CallStep = keyof typeof callSteps;

/* ---------- design system: two made-up APIs for the combobox ---------- */

/** Each names its own fields, the way each use of the component would. */
export const apis = {
  properties: {
    name: "Properties",
    label: "Find a property",
    path: "/properties",
    fields: ["street", "city"],
    rows: [
      ["12 Maple Street", "Philadelphia"],
      ["40 Market Street", "Camden"],
      ["7 Marlow Court", "Pittsburgh"],
      ["215 Palmer Avenue", "Trenton"],
      ["88 Orchard Lane", "Allentown"],
      ["3 Cedar Row", "Wilmington"],
      ["61 Birch Street", "Lancaster"],
    ],
  },
  people: {
    name: "People",
    label: "Find a person",
    path: "/people",
    fields: ["name", "role"],
    rows: [
      ["Maya Example", "Resident"],
      ["Omar Sample", "Leasing agent"],
      ["Marcus Test", "Property manager"],
      ["Emma Placeholder", "Resident"],
      ["Cleo Demo", "Resident"],
      ["Ines Mock", "Leasing agent"],
    ],
  },
};
export type Api = keyof typeof apis;

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;
/** The answer, in the words of the settings: which API, and which of its fields show. */
export const found = (count: number, api: Api, lines: number) => {
  const { path, fields } = apis[api];
  const shown = fields.slice(0, lines).join(" and ");
  return `${plural(count, "suggestion")} from ${path}, showing ${shown}.`;
};
export const WAITING =
  "Waiting for a pause in the typing before it calls the API.";
export const tally = (keys: number, calls: number) =>
  `${plural(keys, "key")}, ${plural(calls, "API call")}`;
