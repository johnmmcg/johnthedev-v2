/* The big title on the first screen flies up and becomes the header, and flies back when
   the page returns to the top.

   `progress` runs from 0 (first screen) to 1 (header). Both ends are measured again every
   frame, so scrolling on or turning back midway never jumps. In flight, copies of the words
   move and both originals are hidden.

   <html data-lifted>   the title has left the first screen
   <html data-flying>   it is on its way
   --landed on the bar  how visible the bar is, 0 to 1 */
import { reducedMotion } from "./motion";

const FLIGHT_MS = 440;
const LEAVE_AT = 4;
const RETURN_AT = 1;
const COPIED = [
  "fontFamily",
  "fontSize",
  "fontWeight",
  "letterSpacing",
  "webkitTextStrokeWidth",
] as const;

type Spot = { node: Text; from: number; to: number };
type Copy = {
  el: HTMLElement;
  box: DOMRect;
  start: Spot;
  end: Spot;
  startColor: string;
  endColor: string;
  /** 1 fades in on the way up, -1 fades out, 0 stays. */
  fade: -1 | 0 | 1;
};

function rectOf({ node, from, to }: Spot) {
  const range = document.createRange();
  range.setStart(node, from);
  range.setEnd(node, to);
  return range.getBoundingClientRect();
}

/** Where `word` is in the text of `root`, at or after `after`. */
function find(root: Element, word: string, after?: Spot): Spot | undefined {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  let reached = !after;
  for (let node = walker.nextNode() as Text | null; node;) {
    reached ||= node === after?.node;
    const from = reached
      ? node.data.indexOf(word, node === after?.node ? after.to : 0)
      : -1;
    if (from >= 0) return { node, from, to: from + word.length };
    node = walker.nextNode() as Text | null;
  }
}

/** `onLeave` runs as the title leaves for the header or starts back from it. */
export function startFlight(
  bar: HTMLElement,
  { onLeave }: { onLeave: (to: "header" | "first screen") => void },
) {
  const root = document.documentElement;
  const john = document.querySelector<HTMLElement>("[data-title-john]")!;
  let copies: Copy[] = [];
  /** The name in the header that the copies fly to. */
  let target: HTMLElement | undefined;
  let progress = 0;
  let goal: 0 | 1 = 0;
  let frame = 0;
  let last = 0;

  function takeOff() {
    const words = document.querySelectorAll(
      `[data-scene="${root.dataset.title}"] .title-mark`,
    );
    const title = [...bar.querySelectorAll<HTMLElement>("[data-name]")].find(
      (name) => name.getClientRects().length,
    );
    if (!title) return;
    target = title;
    let after: Spot | undefined;
    for (const source of [john, ...words]) {
      const word = source.textContent!.trim();
      const start = find(source, word);
      const end = find(title, word, after);
      if (!start || !end) continue;
      after = end;
      const from = getComputedStyle(source);
      const to = getComputedStyle(end.node.parentElement!);
      // Two typefaces: one fades into the other on the way.
      const faces = from.fontFamily === to.fontFamily ? [from] : [from, to];
      faces.forEach((face, i) => {
        const el = document.createElement("span");
        el.textContent = word;
        el.setAttribute("aria-hidden", "true");
        el.style.cssText =
          "position:fixed;left:0;top:0;z-index:21;line-height:1;white-space:nowrap;transform-origin:0 0;pointer-events:none;will-change:transform";
        for (const property of COPIED) el.style[property] = face[property];
        document.body.append(el);
        const text = el.firstChild as Text;
        copies.push({
          el,
          box: rectOf({ node: text, from: 0, to: word.length }),
          start,
          end,
          startColor: from.color,
          endColor: to.color,
          fade: faces.length === 1 ? 0 : i === 0 ? -1 : 1,
        });
      });
    }
    root.setAttribute("data-flying", "");
  }

  function land() {
    for (const { el } of copies) el.remove();
    copies = [];
    root.removeAttribute("data-flying");
  }

  function draw() {
    const eased = progress * progress * (3 - 2 * progress);
    const mix = (from: number, to: number) => from + (to - from) * eased;
    bar.style.setProperty("--landed", String(eased));
    root.toggleAttribute("data-lifted", progress > 0);
    if (!copies.length) return;

    const ends = copies.map(({ start, end }) => [rectOf(start), rectOf(end)]);
    // A quick scroll would carry the title off the top before it lands, so it never
    // starts above its place in the header.
    const drop = Math.max(0, ends[0][1].top - ends[0][0].top);
    copies.forEach(({ el, box, startColor, endColor, fade }, i) => {
      const [start, end] = ends[i];
      const scale = mix(start.height, end.height) / box.height;
      const x = mix(start.left, end.left) - box.left * scale;
      const y = mix(start.top + drop, end.top) - box.top * scale;
      el.style.transform = `translate(${x}px, ${y}px) scale(${scale})`;
      el.style.color = `color-mix(in srgb, ${endColor} ${eased * 100}%, ${startColor})`;
      el.style.opacity = String(
        fade === 0 ? 1 : fade === 1 ? eased : 1 - eased,
      );
    });
  }

  function step(now: number) {
    const change = Math.min(now - last, 50) / FLIGHT_MS;
    last = now;
    progress = goal
      ? Math.min(1, progress + change)
      : Math.max(0, progress - change);
    if (progress === goal) land();
    draw();
    frame = progress === goal ? 0 : requestAnimationFrame(step);
  }

  function finish() {
    cancelAnimationFrame(frame);
    frame = 0;
    progress = goal;
    land();
    draw();
  }

  function go(to: 0 | 1, instant = false) {
    goal = to;
    bar.inert = !goal;
    onLeave(goal ? "header" : "first screen");
    const gone = john.getBoundingClientRect().bottom < -window.innerHeight / 2;
    if (instant || reducedMotion() || gone) {
      finish();
      return;
    }
    if (!copies.length) takeOff();
    if (!frame) {
      last = performance.now();
      frame = requestAnimationFrame(step);
    }
  }

  const wanted = () => (window.scrollY > (goal ? RETURN_AT : LEAVE_AT) ? 1 : 0);
  window.addEventListener(
    "scroll",
    () => {
      const to = wanted();
      if (to !== goal) go(to);
    },
    { passive: true },
  );
  window.addEventListener("resize", () => {
    if (frame) finish();
  });
  // Only when the header now says something else. A quick scroll also crosses into the
  // section with the same name, and that must not cut the flight short.
  const renamed = () => {
    if (frame && target?.hidden) finish();
  };
  document.addEventListener("title:change", renamed);
  document.addEventListener("section:change", renamed);
  go(wanted(), true);
}
