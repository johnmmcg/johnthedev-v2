/* Turning the pages of the close-up on a phone, where it shows one principle at a time.
   Wider than that all four are in view, and this only remembers which one you came for. */
import { reducedMotion } from "../../../lib/motion";

export type Pages = ReturnType<typeof startPages>;

export function startPages(root: HTMLElement) {
  const row = root.querySelector<HTMLElement>("[data-row]")!;
  const ones = [...root.querySelectorAll<HTMLElement>("[data-one]")];
  const links = [...root.querySelectorAll<HTMLElement>("[data-pager] a")];
  const dialog = root.closest("dialog");
  let at = 0;
  /** Where a tap or a key is scrolling to. The pages it passes don't count. */
  let target: number | null = null;
  let width = 0;

  const paged = () => getComputedStyle(row).display === "flex";
  const indexOf = (hash: string) =>
    Math.max(
      0,
      ones.findIndex((one) => `#${one.id}` === hash),
    );
  const address = () =>
    history.replaceState(history.state, "", `#${ones[at].id}`);

  function mark(i: number) {
    at = i;
    ones.forEach((one, k) => one.toggleAttribute("data-current", k === i));
    links.forEach((link, k) => {
      if (k === i) link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
    });
  }
  /** Go straight to one, without scrolling past the others. */
  function show(i: number) {
    target = null;
    mark(i);
    width = row.clientWidth;
    if (paged()) row.scrollTo({ left: i * width, behavior: "instant" });
  }
  function turn(i: number) {
    if (!ones[i] || i === at) return;
    if (reducedMotion()) show(i);
    else {
      target = i;
      mark(i);
      row.scrollTo({ left: i * row.clientWidth, behavior: "smooth" });
    }
    address();
  }

  row.addEventListener(
    "scroll",
    () => {
      // Zooming, closed, or turning the phone: `show` puts it right.
      if (row.closest("[data-moving]")) return;
      if (!row.clientWidth || row.clientWidth !== width || !paged()) return;
      const i = Math.round(row.scrollLeft / width);
      if (target !== null) {
        if (i === target) target = null;
        return;
      }
      if (i === at || !ones[i]) return;
      mark(i);
      address();
    },
    { passive: true },
  );
  row.addEventListener("pointerdown", () => (target = null));
  links.forEach((link, i) =>
    link.addEventListener("click", (event) => {
      event.preventDefault();
      turn(i);
    }),
  );
  (dialog ?? document).addEventListener("keydown", (event) => {
    const { key, altKey, ctrlKey, metaKey } = event as KeyboardEvent;
    const step = key === "ArrowRight" ? 1 : key === "ArrowLeft" ? -1 : 0;
    if (!step || altKey || ctrlKey || metaKey || !paged()) return;
    event.preventDefault();
    turn(at + step);
  });
  new ResizeObserver(() => {
    if (row.clientWidth && row.clientWidth !== width) show(at);
  }).observe(row);

  return { ones, show, indexOf, current: () => at };
}
