/* Going to a section from a link on the page.

   Close by (up to two menu stops and four screens away) the page scrolls there at a pace
   you can follow. Further than that it fades out and in, about a quarter of a second, so
   nothing rushes past. With reduced motion it is simply there.

   Links to any id inside a section work. Every closed <details> around the target
   opens first. On a direct load of /#id the browser does that itself. */
import { reducedMotion } from "./motion";
import { sectionElements } from "./sections";

const NEAR_STOPS = 2;
const NEAR_SCREENS = 4;

let frame = 0;
let stops: HTMLElement[][] = [];
let refreshSections: () => void = () => {};

const stopOf = (el: Element) =>
  stops.findIndex((stop) => stop.some((part) => part.contains(el)));

const stopHere = () =>
  Math.max(
    0,
    stops.findLastIndex(
      ([first]) =>
        first.getBoundingClientRect().top <= window.innerHeight * 0.42,
    ),
  );

function goal(el: Element) {
  const margin = parseFloat(getComputedStyle(el).scrollMarginTop) || 0;
  const top = window.scrollY + el.getBoundingClientRect().top - margin;
  const max = document.documentElement.scrollHeight - window.innerHeight;
  return Math.max(0, Math.min(top, max));
}

const place = (top: number) => window.scrollTo({ top, behavior: "instant" });

const stopGlide = () => {
  cancelAnimationFrame(frame);
  frame = 0;
};

function glide(el: Element) {
  const from = window.scrollY;
  const ms = 480 + (160 * Math.abs(goal(el) - from)) / window.innerHeight;
  let start = 0;
  const step = (now: number) => {
    start ||= now;
    const p = Math.min(1, (now - start) / ms);
    const eased = p < 0.5 ? 4 * p ** 3 : 1 - (2 - 2 * p) ** 3 / 2;
    // The goal is read every frame, so a late picture can't throw it off.
    place(from + (goal(el) - from) * eased);
    frame = p < 1 ? requestAnimationFrame(step) : 0;
  };
  frame = requestAnimationFrame(step);
}

function land(el: Element) {
  place(goal(el));
  refreshSections();
}

function loadPictures(el: Element) {
  const stop = stops[stopOf(el)];
  for (const image of stop?.[0].querySelectorAll("img") ?? []) {
    image.loading = "eager";
  }
}

/** `open` is for a link that promises what is folded up inside a section. */
export function goTo(id: string, open = false) {
  const el = document.getElementById(id);
  if (!el || stopOf(el) < 0) return false;

  stopGlide();
  loadPictures(el);
  // Something that opens in place without a <details> opens itself.
  el.dispatchEvent(
    new CustomEvent("reveal", { bubbles: true, detail: { open } }),
  );
  let details = el.closest("details");
  while (details) {
    details.open = true;
    details = details.parentElement?.closest("details") ?? null;
  }

  const hash = `#${id}`;
  if (location.hash !== hash) {
    history.pushState(null, "", location.pathname + location.search + hash);
  }

  const near =
    Math.abs(stopOf(el) - stopHere()) <= NEAR_STOPS &&
    Math.abs(goal(el) - window.scrollY) <= window.innerHeight * NEAR_SCREENS;
  if (reducedMotion()) land(el);
  else if (near) glide(el);
  else if (document.startViewTransition) {
    // `ready` rejects when the browser skips the fade. The jump has still happened.
    document.startViewTransition(() => land(el)).ready.catch(() => {});
  } else land(el);

  // The keyboard carries on from the target, as it does with a plain link.
  if (el.tabIndex < 0) el.tabIndex = -1;
  el.focus({ preventScroll: true });
  return true;
}

/** `first` is the first screen. `refresh` rereads the current section after a cut. */
export function startJumps(first: HTMLElement, refresh: () => void) {
  refreshSections = refresh;
  stops = [[first]];
  for (const section of sectionElements()) {
    const last = stops.at(-1)!;
    if (last[0].dataset.menu === section.dataset.menu) last.push(section);
    else stops.push([section]);
  }

  const linkOf = (event: Event) =>
    (event.target as Element).closest<HTMLAnchorElement>("a[href*='#']");
  const targetOf = (event: Event) => {
    const link = linkOf(event);
    if (!link || link.pathname !== location.pathname) return null;
    if (link.origin !== location.origin) return null;
    return document.getElementById(decodeURIComponent(link.hash.slice(1)));
  };

  document.addEventListener("click", (event) => {
    if (event.defaultPrevented || event.button) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
      return;
    const el = targetOf(event);
    if (el && goTo(el.id, linkOf(event)!.hasAttribute("data-opens")))
      event.preventDefault();
  });

  // Pointing at a link is enough to start on the pictures it leads to.
  for (const type of ["pointerover", "pointerdown", "focusin"] as const) {
    document.addEventListener(
      type,
      (event) => {
        const el = targetOf(event);
        if (el) loadPictures(el);
      },
      { passive: true },
    );
  }

  // A scroll of your own always wins.
  for (const type of ["wheel", "touchstart", "keydown"] as const) {
    window.addEventListener(type, stopGlide, { passive: true });
  }
}
