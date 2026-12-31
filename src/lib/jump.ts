/* Going to a section from a link on the page.

   Close by (up to two menu stops and four screens away) the page scrolls there at a pace
   you can follow. Further than that it fades out and in, about a quarter of a second, so
   nothing rushes past. With reduced motion it is simply there. The header names the place
   from the start, and nothing in between (headFor in sections.ts).

   Links to any id inside a section work. Every closed <details> around the target
   opens first. On a direct load of /#id the browser does that itself. */
import { reducedMotion } from "./motion";
import { endJump, headFor, sectionElements } from "./sections";
import { hideWayBack, markFound, nameOf, offerWayBack } from "./way-back";

const NEAR_STOPS = 2;
const NEAR_SCREENS = 4;
const FADE_OUT_MS = 90;
const FADE_IN_MS = 180;

/** Stops the jump that is on its way. */
let stop = () => {};
let stops: HTMLElement[][] = [];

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

/** They are less than half a screen apart on the page, wherever it is scrolled to. */
const beside = (link: Element, el: Element) => {
  const { top, height } = el.getBoundingClientRect();
  const apart = Math.abs(top - link.getBoundingClientRect().top);
  return height > 0 && apart < window.innerHeight / 2;
};

const place = (top: number) => window.scrollTo({ top, behavior: "instant" });

/** The page scrolls there. Calls `done` once it has, and returns how to stop it. */
function glide(to: () => number, done: () => void) {
  const from = window.scrollY;
  const ms = 480 + (160 * Math.abs(to() - from)) / window.innerHeight;
  let start = 0;
  let frame = 0;
  const step = (now: number) => {
    start ||= now;
    const p = Math.min(1, (now - start) / ms);
    const eased = p < 0.5 ? 4 * p ** 3 : 1 - (2 - 2 * p) ** 3 / 2;
    // The goal is read every frame, so a late picture can't throw it off.
    place(from + (to() - from) * eased);
    if (p < 1) frame = requestAnimationFrame(step);
    else done();
  };
  frame = requestAnimationFrame(step);
  return () => cancelAnimationFrame(frame);
}

/** A sheet of paper fades in over the page and out again, and the page moves under it. The
    header, and a title on its way, are above it. It's not a view transition: Safari starts
    animations over when one ends, and the title jumped. */
function fade(to: () => number, done: () => void) {
  const sheet = document.createElement("div");
  sheet.style.cssText =
    "position:fixed;inset:0;z-index:18;background:var(--paper);pointer-events:none";
  document.body.append(sheet);
  const out = sheet.animate({ opacity: [0, 1] }, FADE_OUT_MS);
  out.onfinish = () => {
    place(to());
    done();
    sheet.animate(
      { opacity: [1, 0] },
      { duration: FADE_IN_MS, easing: "ease-out", fill: "forwards" },
    ).onfinish = () => sheet.remove();
  };
  return () => {
    out.cancel();
    sheet.remove();
  };
}

/** `to` is where the page should end up, for something inside `el`. */
function travel(el: Element, to: () => number, done?: () => void) {
  const near =
    Math.abs(stopOf(el) - stopHere()) <= NEAR_STOPS &&
    Math.abs(to() - window.scrollY) <= window.innerHeight * NEAR_SCREENS;
  const arrived = () => {
    stop = () => {};
    endJump();
    done?.();
  };
  headFor(el);
  if (reducedMotion()) {
    place(to());
    arrived();
    return;
  }
  const halt = (near ? glide : fade)(to, arrived);
  stop = () => {
    stop = () => {};
    halt();
    endJump();
  };
}

/** Remembers where a link is in the window, so the page can come back to it. */
function wayBackTo(link: HTMLAnchorElement) {
  const { top } = link.getBoundingClientRect();
  const url = location.href;
  return () => {
    stop();
    history.replaceState(null, "", url);
    const to = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const y = window.scrollY + link.getBoundingClientRect().top - top;
      return Math.max(0, Math.min(y, max));
    };
    travel(link, to, () => markFound(link));
    link.focus({ preventScroll: true });
  };
}

/* The browser's Back returns to the same distance down the page. When the jump opened
   something further up, that is the wrong place now, so the link goes back to its own. */
const BACK_MS = 300;
const left = new Map<number, { link: Element; top: number }>();

function leave(link: Element) {
  const key = left.size + 1;
  left.set(key, { link, top: link.getBoundingClientRect().top });
  history.replaceState({ ...history.state, left: key }, "");
}

function backToLink({ state }: PopStateEvent) {
  const from = left.get(state?.left);
  if (!from) return;
  stop();
  // Only for this one time: after it the browser's own place is right.
  history.replaceState({ ...state, left: undefined }, "");
  // Safari scrolls to its own place after this runs, so the link is held for a moment.
  const until = performance.now() + BACK_MS;
  let frame = 0;
  const hold = () => {
    const { top, height } = from.link.getBoundingClientRect();
    if (height && Math.abs(top - from.top) >= 1)
      place(window.scrollY + top - from.top);
    if (performance.now() < until) frame = requestAnimationFrame(hold);
  };
  stop = () => {
    stop = () => {};
    cancelAnimationFrame(frame);
  };
  hold();
}

function loadPictures(el: Element) {
  const [first] = stops[stopOf(el)] ?? [];
  for (const image of first?.querySelectorAll("img") ?? []) {
    image.loading = "eager";
  }
}

/** `open` is for a link that promises what is folded up inside a section. */
export function goTo(id: string, open = false) {
  const el = document.getElementById(id);
  if (!el || stopOf(el) < 0) return false;

  stop();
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

  travel(el, () => goal(el));

  // The keyboard carries on from the target, as it does with a plain link.
  if (el.tabIndex < 0) el.tabIndex = -1;
  el.focus({ preventScroll: true });
  return true;
}

/** `first` is the first screen. */
export function startJumps(first: HTMLElement) {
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
    return document.getElementById(link.hash.slice(1));
  };

  document.addEventListener("click", (event) => {
    if (event.defaultPrevented || event.button) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
      return;
    const el = targetOf(event);
    if (!el) return;
    const link = linkOf(event)!;
    const back = wayBackTo(link);
    const near = beside(link, el);
    leave(link);
    if (!goTo(el.id, link.hasAttribute("data-opens"))) return;
    event.preventDefault();
    // A link in the middle of something offers the way back to it. The first screen's links
    // and the header's are only the way in, and one to something right below needs none.
    if (link.closest("main") && stopOf(link) > 0 && !near) {
      const after =
        link.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING;
      offerWayBack({
        go: back,
        name: nameOf(link),
        link,
        to: after ? "up" : "down",
      });
    } else hideWayBack();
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

  window.addEventListener("popstate", backToLink);

  // A scroll of your own always wins.
  for (const type of ["wheel", "touchstart", "keydown"] as const) {
    window.addEventListener(type, () => stop(), { passive: true });
  }
}
