/* Which section is on screen.

   Every <Section> carries data-section (its id) and data-menu (the id the menu shows
   for it). The current one is the last whose top is above a line 42% down the view.
   Above the first section, `current` is null: that is the first screen. One that is
   folded away does not count.

   A jump names where it is going as it sets off, and keeps to that until it is over
   (headFor). Scrolled by hand, a section is named once the page slows down in it, so a
   flick past several doesn't name them all.

   Listen for "section:change" on document. */
export type SectionChange = { section: string | null; menu: string | null };

declare global {
  interface DocumentEventMap {
    "section:change": CustomEvent<SectionChange>;
    "jump:start": Event;
    "jump:end": Event;
  }
}

const LINE = 0.42;
/** The page is slow when it moves less than this many screens a second, for this long. */
const SLOW = 1.6;
const SLOW_MS = 150;
/** A name stays up this long, so the last one is done arriving. */
const STAY_MS = 600;

export const sectionElements = () => [
  ...document.querySelectorAll<HTMLElement>("[data-section]"),
];

function read(elements: HTMLElement[]): HTMLElement | null {
  const line = window.innerHeight * LINE;
  const bottom = window.scrollY + window.innerHeight;
  if (
    window.scrollY > 0 &&
    bottom >= document.documentElement.scrollHeight - 4
  ) {
    return elements.at(-1) ?? null;
  }
  return (
    elements.findLast(
      (el) =>
        el.getClientRects().length && el.getBoundingClientRect().top <= line,
    ) ?? null
  );
}

let current: SectionChange = { section: null, menu: null };
export const currentSection = () => current;

/** When the name last changed. */
let named = -Infinity;
function name(el: HTMLElement | null) {
  const section = el?.dataset.section ?? null;
  if (section === current.section) return;
  current = { section, menu: el?.dataset.menu ?? null };
  named = performance.now();
  document.dispatchEvent(
    new CustomEvent("section:change", { detail: current }),
  );
}

let jumping = false;
let update = () => {};
/** A jump is on its way to `el`. */
export function headFor(el: Element) {
  jumping = true;
  name(el.closest<HTMLElement>("[data-section]"));
  document.dispatchEvent(new Event("jump:start"));
}
/** It got there, or was stopped on the way. */
export function endJump() {
  if (!jumping) return;
  jumping = false;
  document.dispatchEvent(new Event("jump:end"));
  update();
}
/** Whether a jump is on its way: to a section, or back to the first screen. */
export const headingFor = () =>
  jumping ? (current.section === null ? "first screen" : "section") : null;

export function startSections() {
  const elements = sectionElements();
  let due = 0;
  let timer = 0;

  const wait = () => {
    const from = window.scrollY;
    const ms = Math.max(SLOW_MS, named + STAY_MS - performance.now());
    timer = window.setTimeout(() => {
      timer = 0;
      if (jumping) return;
      const screens = Math.abs(window.scrollY - from) / window.innerHeight;
      if (screens / (ms / 1000) > SLOW) wait();
      else name(read(elements));
    }, ms);
  };
  update = () => {
    due = 0;
    if (jumping || timer) return;
    if ((read(elements)?.dataset.section ?? null) !== current.section) wait();
  };
  const ask = () => {
    due ||= requestAnimationFrame(update);
  };

  window.addEventListener("scroll", ask, { passive: true });
  window.addEventListener("resize", ask);
  // Something opened or closed, so the sections under it moved.
  new ResizeObserver(ask).observe(document.body);
  name(read(elements));
}
