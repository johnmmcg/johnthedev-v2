import { reducedMotion } from "../../../lib/motion";

const HOVER_MS = 70;

/* The lineup. On a wide screen one panel is open at a time: point at it, click it, or use
   the arrows. Below that it is a strip, and the arrows scroll it. */
export function startLineup(section: HTMLElement) {
  const row = section.querySelector<HTMLElement>("[data-lineup]")!;
  const number = section.querySelector<HTMLElement>("[data-number]")!;
  const name = section.querySelector<HTMLElement>("[data-name]")!;
  const steps = [...section.querySelectorAll<HTMLButtonElement>("[data-step]")];
  const stops = [...row.children] as HTMLElement[];
  const tabs = stops.map((stop) => stop.querySelector("button")!);
  const wide = window.matchMedia("(min-width: 60rem)");
  const last = stops.length - 1;

  let open = last;
  let hover = 0;
  let pointed = -1;
  let width = 0;
  let ownScrollUntil = 0;

  const middle = (i: number) => {
    const { offsetLeft, offsetWidth } = stops[i];
    const left = offsetLeft + (offsetWidth - row.clientWidth) / 2;
    return Math.max(0, Math.min(left, row.scrollWidth - row.clientWidth));
  };

  function mark(i: number) {
    if (i !== open) name.textContent = `, ${tabs[i].textContent.trim()}`;
    open = i;
    number.textContent = String(i + 1);
    stops.forEach((stop, k) => stop.toggleAttribute("data-open", k === i));
    tabs.forEach((tab, k) => {
      if (wide.matches) tab.ariaExpanded = String(k === i);
      else tab.removeAttribute("aria-expanded");
    });
    for (const step of steps) {
      const end = Number(step.dataset.step) < 0 ? 0 : last;
      step.ariaDisabled = String(i === end);
    }
  }

  function go(i: number, behavior: ScrollBehavior = "smooth") {
    window.clearTimeout(hover);
    mark(Math.max(0, Math.min(last, i)));
    if (wide.matches) return;
    ownScrollUntil = performance.now() + 700;
    row.scrollTo({
      left: middle(open),
      behavior: reducedMotion() ? "instant" : behavior,
    });
  }

  for (const step of steps) {
    step.addEventListener("click", () => go(open + Number(step.dataset.step)));
  }
  stops.forEach((stop, i) => {
    tabs[i].addEventListener("click", () => go(i));
    // Only a mouse that moves. The page also scrolls past one that is resting.
    stop.addEventListener("pointermove", (event) => {
      if (event.pointerType !== "mouse" || !wide.matches) return;
      if (pointed === i || (!event.movementX && !event.movementY)) return;
      pointed = i;
      window.clearTimeout(hover);
      hover = window.setTimeout(mark, HOVER_MS, i);
    });
    stop.addEventListener("pointerleave", () => {
      pointed = -1;
      window.clearTimeout(hover);
    });
    // So the Back button finds the panel that was left open.
    stop
      .querySelector("a")!
      .addEventListener("click", () =>
        history.replaceState({ ...history.state, stop: i }, ""),
      );
  });

  row.addEventListener(
    "scroll",
    () => {
      if (wide.matches || performance.now() < ownScrollUntil) return;
      const distance = (i: number) => Math.abs(middle(i) - row.scrollLeft);
      const nearest = stops.reduce(
        (best, _, i) => (distance(i) < distance(best) ? i : best),
        0,
      );
      if (nearest !== open) mark(nearest);
    },
    { passive: true },
  );

  new ResizeObserver(() => {
    if (row.clientWidth === width) return;
    width = row.clientWidth;
    if (wide.matches) row.scrollLeft = 0;
    go(open, "instant");
  }).observe(row);

  const left = history.state?.stop;
  go(stops[left] ? left : last, "instant");
}
