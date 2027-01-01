/* A link in the middle of a page can take you somewhere else, and a button in the corner of
   the window takes you back to it (components/shell/WayBack.astro). It names the place, from
   the nearest data-back-to around the link. It stays until you take it, press Escape, or get
   back to the link on your own. If you follow another link from there, it takes you back one
   link at a time. Once you read on it folds to its arrow, which opens it again, and it's
   whole for the next link. The browser's own Back works as well.

   A page of its own has a way back in its header. When that leads somewhere other than the
   link you came from, the button shows there too. */

import { headingFor } from "./sections";
import { drop, keep, kept } from "./session";

interface Way {
  go: () => void;
  /** What the button calls the place. */
  name: string;
  /** Where the link is, if it's on this page, and which way it is from here. */
  link?: Element;
  to?: "up" | "down";
}
const ways: Way[] = [];
let watch: IntersectionObserver | undefined;
const pill = () => document.querySelector<HTMLElement>("[data-way-back]");

export const nameOf = (link: Element) =>
  link.closest<HTMLElement>("[data-back-to]")?.dataset.backTo ??
  "where you were";

// ---------- folding ----------
/** How far you read before it folds, and how long the page is still before that counts. */
const READ = 96;
const STILL = 300;
/** Where the page came to rest. Nothing while a jump is still moving it. */
let rest: number | undefined;
let stillness = 0;

function settle() {
  window.clearTimeout(stillness);
  stillness = window.setTimeout(() => {
    // On a slow phone a jump can go this long between two frames.
    if (!headingFor()) rest ??= window.scrollY;
  }, STILL);
}

/** Folds the button to its arrow, or opens it again. */
function fold(el: HTMLElement, on: boolean) {
  const go = el.querySelector<HTMLElement>("[data-go]")!;
  el.toggleAttribute("data-folded", on);
  if (on) go.setAttribute("aria-label", "Show the way back");
  else go.removeAttribute("aria-label");
}

/** The arrow keeps pointing at the link as you go past it. */
function point(el: HTMLElement) {
  const way = ways.at(-1);
  if (!way) return;
  if (way.link) {
    const { top, bottom } = way.link.getBoundingClientRect();
    if (bottom < 0) way.to = "up";
    else if (top > window.innerHeight) way.to = "down";
  }
  el.dataset.to = way.to ?? "left";
}

function onScroll() {
  const el = pill();
  if (!el || !ways.length) return;
  if (rest === undefined) return settle();
  point(el);
  if (el.hasAttribute("data-folded")) return;
  if (Math.abs(window.scrollY - rest) > READ) fold(el, true);
}

/** Shows the button for the last link followed, or puts it away if there is none. */
function show() {
  watch?.disconnect();
  const way = ways.at(-1);
  const el = pill();
  el?.toggleAttribute("data-shown", ways.length > 0);
  if (!way) return;
  if (el) {
    el.querySelector("[data-place-name]")!.textContent = way.name;
    point(el);
  }
  if (!way.link) return;
  let left = false;
  watch = new IntersectionObserver(([{ isIntersecting }]) => {
    if (!isIntersecting) left = true;
    else if (left) {
      ways.pop();
      show();
    }
  });
  watch.observe(way.link);
}

export function hideWayBack() {
  ways.length = 0;
  show();
}

export function offerWayBack(way: Way) {
  ways.push(way);
  const el = pill();
  if (el) fold(el, false);
  // Lets that land first, so it comes up whole.
  if (el && !el.hasAttribute("data-shown")) el.getBoundingClientRect();
  rest = undefined;
  settle();
  show();
}

/** Fills the link for a moment once you're back at it, so you find the exact spot. */
export function markFound(link: Element) {
  link.setAttribute("data-found", "");
  link.getBoundingClientRect();
  link.setAttribute("data-found", "on");
  window.setTimeout(() => link.setAttribute("data-found", ""), 1500);
  window.setTimeout(() => link.removeAttribute("data-found"), 2000);
}

// ---------- from one page to another ----------
const KEY = "way-back";
const HOLD = 1500;
interface Left {
  /** The page the link goes to, and the one it's on. */
  to: string;
  from: string;
  name: string;
  /** Which of the links to that page it is, and how far down the window it was. */
  nth: number;
  top: number;
  /** The ids around it. */
  inside: string[];
}
const linksTo = (page: string) =>
  [...document.querySelectorAll<HTMLAnchorElement>("main a[href]")].filter(
    (link) => link.origin === location.origin && link.pathname === page,
  );

function remember(event: MouseEvent) {
  const link = (event.target as Element).closest<HTMLAnchorElement>(
    "main a[href]",
  );
  if (!link || link.origin !== location.origin) return;
  /* A download or a new tab leaves this page where it is. */
  if (link.download || link.target) return;
  if (link.pathname === location.pathname) return;
  const inside: string[] = [];
  for (let el = link.parentElement; el; el = el.parentElement)
    if (el.id) inside.push(el.id);
  const left: Left = {
    to: link.pathname,
    from: location.pathname,
    name: nameOf(link),
    nth: linksTo(link.pathname).indexOf(link),
    top: link.getBoundingClientRect().top,
    inside,
  };
  keep(KEY, JSON.stringify(left));
}

const lastLeft = () => JSON.parse(kept(KEY) ?? "null") as Left | null;

/** The link you left this page by, now that you're back on it. */
function leftHere() {
  const left = lastLeft();
  if (left?.from !== location.pathname) return;
  drop(KEY);
  return left;
}

function arrive() {
  const left = lastLeft();
  if (!left) return;

  if (left.to === location.pathname) {
    const up = document.querySelector<HTMLAnchorElement>("[data-up] a");
    const there =
      up?.pathname === left.from && left.inside.includes(up.hash.slice(1));
    if (up?.hash && !there)
      offerWayBack({ go: () => history.back(), name: left.name });
    return;
  }

  // Most browsers keep the page as it was, and this never runs. When one loads it again,
  // whatever the link was in opens, and the link goes back to its place.
  const [entry] = performance.getEntriesByType("navigation");
  const { type } = entry as PerformanceNavigationTiming;
  if (type !== "back_forward" || !leftHere()) return;
  const link = linksTo(left.to)[left.nth];
  if (!link) return;
  afterLoad(() => {
    reveal(link);
    link.focus({ preventScroll: true });
    markFound(link);
    holdAt(link, left.top);
  });
}

const reveal = (el: Element) =>
  el.dispatchEvent(
    new CustomEvent("reveal", { bubbles: true, detail: { open: true } }),
  );

function afterLoad(run: () => void) {
  if (document.readyState === "complete") run();
  else window.addEventListener("load", () => setTimeout(run), { once: true });
}

/** On a slow load the browser can still scroll to the address's own spot, so this holds the
    page for a moment. A scroll of your own always wins. */
function holdAt(el: Element, top: number) {
  const until = performance.now() + HOLD;
  const yours = new AbortController();
  for (const type of ["wheel", "touchstart", "pointerdown", "keydown"])
    window.addEventListener(type, () => yours.abort(), {
      passive: true,
      signal: yours.signal,
    });
  const hold = () => {
    if (yours.signal.aborted) return;
    const off = el.getBoundingClientRect().top - top;
    if (Math.abs(off) >= 1) window.scrollBy({ top: off, behavior: "instant" });
    if (performance.now() < until) requestAnimationFrame(hold);
    else yours.abort();
  };
  hold();
}

// ---------- the same page again ----------
/* A reload closes everything. The one you were reading opens again, at the same line. */
const READING = "reading";
const ROOMS = "main [role=region][id]";

function rememberReading() {
  const middle = window.innerHeight / 2;
  const room = [...document.querySelectorAll(ROOMS)].find((el) => {
    const { top, bottom } = el.getBoundingClientRect();
    return top < middle && bottom > middle;
  });
  if (!room) return drop(READING);
  const { top } = room.getBoundingClientRect();
  const { pathname: page } = location;
  keep(READING, JSON.stringify({ page, id: room.id, top }));
}

function readOn() {
  const was = JSON.parse(kept(READING) ?? "null") as {
    page: string;
    id: string;
    top: number;
  } | null;
  drop(READING);
  const [entry] = performance.getEntriesByType("navigation");
  if ((entry as PerformanceNavigationTiming).type !== "reload") return;
  const room =
    was?.page === location.pathname && document.getElementById(was.id);
  if (!room) return;
  afterLoad(() => {
    reveal(room);
    holdAt(room, was.top);
  });
}

export function startWayBack() {
  const el = pill()!;
  const go = el.querySelector<HTMLElement>("[data-go]")!;
  go.addEventListener("click", () => {
    if (el.hasAttribute("data-folded")) {
      fold(el, false);
      rest = window.scrollY;
      // Safari doesn't focus a button you click.
      go.focus({ preventScroll: true });
      return;
    }
    const way = ways.pop();
    show();
    way?.go();
  });
  document.addEventListener("keydown", ({ key }) => {
    if (key === "Escape") hideWayBack();
  });
  window.addEventListener("popstate", hideWayBack);
  window.addEventListener("scroll", onScroll, { passive: true });
  document.addEventListener("jump:end", settle);
  // A scroll of your own counts from where it starts, even if the page was still moving.
  for (const type of ["wheel", "touchstart"])
    window.addEventListener(type, () => (rest ??= window.scrollY), {
      passive: true,
    });
  // The browser kept the page as it was.
  window.addEventListener("pageshow", ({ persisted }) => {
    const left = persisted && leftHere();
    const link = left && linksTo(left.to)[left.nth];
    if (link) markFound(link);
  });
  document.addEventListener("click", remember);
  arrive();
  window.addEventListener("pagehide", rememberReading);
  readOn();
}
