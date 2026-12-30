/* A link in the middle of a page can take you somewhere else, and a button at the foot of the
   window takes you back to it (components/shell/WayBack.astro). It stays until you take it,
   press Escape, or get back to the link on your own. If you follow another link from there,
   it takes you back one link at a time. It folds into a round button in the corner, which opens
   it again, and it's whole for the next link. The browser's own Back works as well.

   A page of its own has a way back in its header. When that leads somewhere other than the
   link you came from, the button shows there too. */

interface Way {
  go: () => void;
  link?: Element;
}
const ways: Way[] = [];
let watch: IntersectionObserver | undefined;
const pill = () => document.querySelector<HTMLElement>("[data-way-back]");

/** Folds the button into the corner, or opens it again. */
function fold(el: HTMLElement, on: boolean) {
  const go = el.querySelector<HTMLElement>("[data-go]")!;
  el.toggleAttribute("data-folded", on);
  if (on) go.setAttribute("aria-label", "Show the way back");
  else go.removeAttribute("aria-label");
}

/** Shows the button for the last link followed, or puts it away if there is none. */
function show() {
  watch?.disconnect();
  const link = ways.at(-1)?.link;
  pill()?.toggleAttribute("data-shown", ways.length > 0);
  if (!link) return;
  let left = false;
  watch = new IntersectionObserver(([{ isIntersecting }]) => {
    if (!isIntersecting) left = true;
    else if (left) {
      ways.pop();
      show();
    }
  });
  watch.observe(link);
}

export function hideWayBack() {
  ways.length = 0;
  show();
}

/** `link` is where `go` goes, if it's on this page. */
export function offerWayBack(go: () => void, link?: Element) {
  ways.push({ go, link });
  const el = pill();
  if (el) fold(el, false);
  // Lets that land first, so it rises in the middle and not from the corner.
  if (el && !el.hasAttribute("data-shown")) el.getBoundingClientRect();
  show();
}

// ---------- from one page to another ----------
const KEY = "way-back";
const HOLD = 1500;
interface Left {
  /** The page the link goes to, and the one it's on. */
  to: string;
  from: string;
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
  if (link.pathname === location.pathname) return;
  const inside: string[] = [];
  for (let el = link.parentElement; el; el = el.parentElement)
    if (el.id) inside.push(el.id);
  const left: Left = {
    to: link.pathname,
    from: location.pathname,
    nth: linksTo(link.pathname).indexOf(link),
    top: link.getBoundingClientRect().top,
    inside,
  };
  sessionStorage.setItem(KEY, JSON.stringify(left));
}

function arrive() {
  const left = JSON.parse(sessionStorage.getItem(KEY) ?? "null") as Left | null;
  if (!left) return;

  if (left.to === location.pathname) {
    const up = document.querySelector<HTMLAnchorElement>("[data-up] a");
    const there =
      up?.pathname === left.from && left.inside.includes(up.hash.slice(1));
    if (up?.hash && !there) offerWayBack(() => history.back());
    return;
  }

  // Most browsers keep the page as it was, and this never runs. When one loads it again,
  // whatever the link was in opens, and the link goes back to its place.
  const [entry] = performance.getEntriesByType("navigation");
  const { type } = entry as PerformanceNavigationTiming;
  if (left.from !== location.pathname || type !== "back_forward") return;
  sessionStorage.removeItem(KEY);
  const link = linksTo(left.to)[left.nth];
  if (!link) return;
  const place = () => {
    link.dispatchEvent(
      new CustomEvent("reveal", { bubbles: true, detail: { open: true } }),
    );
    link.focus({ preventScroll: true });
    // On a slow load the browser can still scroll to the address's own spot after this, so
    // the link is held there for a moment. A scroll of your own always wins.
    const until = performance.now() + HOLD;
    const yours = new AbortController();
    for (const type of ["wheel", "touchstart", "pointerdown", "keydown"])
      window.addEventListener(type, () => yours.abort(), {
        passive: true,
        signal: yours.signal,
      });
    const hold = () => {
      if (yours.signal.aborted) return;
      const off = link.getBoundingClientRect().top - left.top;
      if (Math.abs(off) >= 1)
        window.scrollBy({ top: off, behavior: "instant" });
      if (performance.now() < until) requestAnimationFrame(hold);
      else yours.abort();
    };
    hold();
  };
  if (document.readyState === "complete") place();
  else window.addEventListener("load", () => setTimeout(place), { once: true });
}

export function startWayBack() {
  const el = pill()!;
  const go = el.querySelector<HTMLElement>("[data-go]")!;
  go.addEventListener("click", () => {
    if (el.hasAttribute("data-folded")) {
      fold(el, false);
      // Safari doesn't focus a button you click.
      go.focus({ preventScroll: true });
      return;
    }
    const way = ways.pop();
    show();
    way?.go();
  });
  el.querySelector("[data-fold]")!.addEventListener("click", () => {
    fold(el, true);
    go.focus({ preventScroll: true });
  });
  document.addEventListener("keydown", ({ key }) => {
    if (key === "Escape") hideWayBack();
  });
  window.addEventListener("popstate", hideWayBack);
  document.addEventListener("click", remember);
  arrive();
}
