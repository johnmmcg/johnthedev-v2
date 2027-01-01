import { reducedMotion } from "../../lib/motion";

/* How much shorter the phone's band gets, as in Timeline.astro. */
const SHORTER_REM = 4.5;

/* The portrait beside the text follows the stop you are reading, and so does the address.
   The buttons and the left and right arrow keys go from stop to stop. */
export function startTimeline(timeline: HTMLElement) {
  const stops = [...timeline.querySelectorAll<HTMLElement>("[data-stop]")];
  const heads = stops.map((stop) => stop.querySelector("header")!);
  const skills = stops.map((stop) =>
    stop.querySelector<HTMLElement>(".skills")!,
  );
  const [later, earlier] =
    timeline.querySelectorAll<HTMLButtonElement>("[data-step]");
  const status = timeline.querySelector<HTMLElement>("[data-status]")!;
  const last = stops.length - 1;
  const bar = document.querySelector<HTMLElement>("body > header")!;

  let shrunk = 0;
  let current = 0;
  let moved = false;
  let frame = 0;
  // While a button's own scroll runs, the stops it passes don't count.
  let glideUntil = 0;
  let heldAt: number | null = null;

  function show(i: number) {
    if (i !== current) {
      stops[current].removeAttribute("data-on");
      stops[i].setAttribute("data-on", "");
      current = i;
    }
    later.ariaDisabled = String(i === 0);
    earlier.ariaDisabled = String(i === last);
    const hash = `#${heads[i].id}`;
    if (moved && location.hash !== hash) {
      history.replaceState(history.state, "", hash);
    }
  }

  /** On a phone the band gets shorter as the list goes under it. */
  function shrink() {
    const { top } = timeline.getBoundingClientRect();
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
    const under = bar.offsetHeight - top;
    const small = Math.min(1, Math.max(0, under / (SHORTER_REM * rem)));
    if (small === shrunk) return;
    shrunk = small;
    timeline.style.setProperty("--small", small.toFixed(3));
  }

  /** The stop whose name has passed the upper third of the screen. */
  function read() {
    frame = 0;
    shrink();
    const now = performance.now();
    if (now < glideUntil) {
      glideUntil = now + 160;
      heldAt = window.scrollY;
      return;
    }
    if (heldAt !== null && Math.abs(window.scrollY - heldAt) < 24) return;
    heldAt = null;
    const line = parseFloat(getComputedStyle(heads[1]).scrollMarginTop);
    const reach = line + 2 + (window.innerHeight - line) * 0.3;
    const passed = heads.findLastIndex(
      (head) => head.getBoundingClientRect().top <= reach,
    );
    show(Math.max(0, passed));
  }

  function go(i: number) {
    const button = i < current ? later : earlier;
    if (i < 0 || i > last) {
      button.removeAttribute("data-nudge");
      void button.offsetWidth;
      button.setAttribute("data-nudge", "");
      return;
    }
    moved = true;
    heldAt = window.scrollY;
    glideUntil = performance.now() + 700;
    show(i);
    status.textContent = heads[i].querySelector("h2")!.textContent;
    heads[i].scrollIntoView({
      behavior: reducedMotion() ? "instant" : "smooth",
    });
  }

  function measure() {
    stops.forEach((stop, i) => {
      stop.style.setProperty("--skills", `${skills[i].offsetHeight}px`);
      stop.style.setProperty("--title", `${heads[i].offsetHeight}px`);
      // How far the dates sit below the top of the name, less the gap above them.
      const dates = heads[i].querySelector(".when")!;
      const named =
        dates.getBoundingClientRect().top -
        heads[i].getBoundingClientRect().top;
      stop.style.setProperty("--named", `${Math.max(0, named - 14)}px`);
    });
    timeline.style.setProperty(
      "--last-skills",
      `${skills[last].offsetHeight}px`,
    );
  }

  later.addEventListener("click", () => go(current - 1));
  earlier.addEventListener("click", () => go(current + 1));
  document.addEventListener("keydown", (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey)
      return;
    if (event.key === "ArrowLeft") go(current + 1);
    else if (event.key === "ArrowRight") go(current - 1);
    else return;
    event.preventDefault();
  });
  window.addEventListener(
    "scroll",
    () => {
      moved = true;
      frame ||= requestAnimationFrame(read);
    },
    { passive: true },
  );
  window.addEventListener("resize", () => {
    measure();
    read();
  });

  let interacted = false;
  for (const type of ["wheel", "touchstart", "keydown", "pointerdown"]) {
    window.addEventListener(type, () => (interacted = true), {
      once: true,
      passive: true,
    });
  }

  // The heights settle after the browser has gone to the address, so go there again,
  // unless this is a reload or the Back button and the scroll position is the visitor's.
  const [visit] = performance.getEntriesByType(
    "navigation",
  ) as PerformanceNavigationTiming[];
  const target = heads.find((head) => `#${head.id}` === location.hash);
  const settleIn = () => {
    measure();
    if (target && visit.type === "navigate" && !interacted)
      target.scrollIntoView();
    read();
  };
  settleIn();
  document.fonts.ready.then(settleIn);
}
