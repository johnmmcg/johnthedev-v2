/* A gentle settle for the six "John the" sections, the ones with data-settle.

   When a scroll comes to rest just short of a section, or just past its top, the page
   settles on it. It leaves the middle of a section alone, waits while a finger is down,
   only follows a scroll the visitor made, and is off with reduced motion. CSS scroll
   snapping sends a short scroll back to where it started, so it can't do this. */
import { reducedMotion } from "./motion";

const REST_MS = 140;
const AHEAD = 0.24;
const BEHIND = 0.12;
const SCROLL_KEYS = /^(Arrow(Up|Down)|Page(Up|Down)| )$/;
const CONTROLS = /^(INPUT|TEXTAREA|SELECT|BUTTON|SUMMARY)$/;

export function startSettle() {
  const targets = [...document.querySelectorAll<HTMLElement>("[data-settle]")];
  let fingerDown = false;
  let ownScroll = false;
  let direction = 1;
  let lastY = window.scrollY;
  let busyUntil = 0;
  let timer = 0;

  const settle = () => {
    if (!ownScroll || fingerDown || reducedMotion()) return;
    if (performance.now() < busyUntil) return;
    ownScroll = false;
    const view = window.innerHeight;
    let best: number | null = null;
    for (const el of targets) {
      const margin = parseFloat(getComputedStyle(el).scrollMarginTop) || 0;
      const distance = el.getBoundingClientRect().top - margin;
      const ahead = distance * direction;
      const inReach =
        ahead > 0 ? ahead <= view * AHEAD : -ahead <= view * BEHIND;
      if (Math.abs(distance) <= 2 || !inReach) continue;
      if (best === null || Math.abs(distance) < Math.abs(best)) best = distance;
    }
    if (best === null) return;
    busyUntil = performance.now() + 500;
    window.scrollBy({ top: best, behavior: "smooth" });
  };

  const waitForRest = () => {
    window.clearTimeout(timer);
    timer = window.setTimeout(settle, REST_MS);
  };
  const passive = { passive: true };

  window.addEventListener("wheel", (e) => (ownScroll ||= !e.ctrlKey), passive);
  window.addEventListener("touchmove", () => (ownScroll = true), passive);
  window.addEventListener("keydown", (event) => {
    const { tagName } = event.target as Element;
    if (SCROLL_KEYS.test(event.key) && !CONTROLS.test(tagName))
      ownScroll = true;
  });
  window.addEventListener(
    "touchstart",
    () => {
      fingerDown = true;
      window.clearTimeout(timer);
    },
    passive,
  );
  for (const type of ["touchend", "touchcancel"] as const) {
    window.addEventListener(
      type,
      (event) => {
        fingerDown = event.touches.length > 0;
        waitForRest();
      },
      passive,
    );
  }
  window.addEventListener(
    "scroll",
    () => {
      if (window.scrollY !== lastY) {
        if (performance.now() > busyUntil) {
          direction = window.scrollY > lastY ? 1 : -1;
        }
        lastY = window.scrollY;
      }
      waitForRest();
    },
    passive,
  );
}
