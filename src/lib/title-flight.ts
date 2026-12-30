/* The big title on the first screen flies up and becomes the header, and flies back when
   the page returns to the top.

   In flight, copies of the words move and both originals are hidden. Each flight is worked
   out once, as it starts, and handed to the browser as an animation of transforms and
   opacity, so a busy page or a late scroll event can't make it stutter. It starts from
   wherever the words are, so turning back midway never jumps.

   A jump from the first screen sends the title off at once, before the page moves. When it
   is going somewhere with another name, the header has that name already, and the title
   fades out where it is. On the way back it fades in if the header had another name.

   On the way up the copies are fixed to the window, like the header they fly to. On the
   way back they are part of the page, like the title, so they stay with it while the page
   is still moving or bouncing.

   <html data-docked>   the header has the title, or is about to
   <html data-lifted>   the title has left the first screen
   <html data-flying>   it is on its way
   "title:landed"       on document, once the words are where they were going */
import { reducedMotion } from "./motion";
import { headingFor } from "./sections";

const FLIGHT_MS = 420;
/** Points along the way that are worked out. The browser fills in between. */
const POINTS = 32;
/** The header covers the page early, so the words don't cross other words for long. */
const BAR_MS = 140;
/** One typeface turns into the other on this part of the way, where the words move fast. */
const TURN_FROM = 0.1;
const TURN_TO = 0.17;
/** A title that isn't what the header says comes or goes in this long. */
const APPEAR_MS = 150;
const VANISH_MS = 90;
/** How far down the page the title leaves. */
const LEAVE_AT = 4;
/** It sets off back once the page is at the top, or has stopped this near it. On a page that
    is still moving, the words would be carried past their place. */
const RETURN_AT = 24;
const STOPPED_MS = 80;
/** Scrolling back this far means it. A finger is never quite still. */
const TURNED = 12;
const COPIED = [
  "fontFamily",
  "fontSize",
  "fontWeight",
  "letterSpacing",
  "webkitTextStrokeWidth",
] as const;

type Spot = { node: Text; from: number; to: number };
type Box = { left: number; top: number; width: number; height: number };
/** How far along its own way each part of a box is, when the flight is `at` of the way. */
type Route = { x: Curve; y: Curve; size: Curve };
type Curve = (at: number) => number;
type Copy = {
  el: HTMLElement;
  /** The words' own box, before any transform. */
  box: Box;
  start: Spot;
  end: Spot;
  startColor: string;
  endColor: string;
  /** Which end's typeface it wears. Both, when they are the same. */
  face: "start" | "end" | "both";
  path: Box[];
  /** How much of it there is along the way, whichever typeface it wears. */
  there: number[];
  flight?: Animation;
};

/** A higher `late` holds it back at first. A higher `early` gets it nearly there sooner. It
    is all the way there `by` this much of the flight. */
const curve =
  (late: number, early: number, by = 1): Curve =>
  (at) =>
    1 - (1 - Math.min(1, at / by) ** late) ** early;
/* The words share a line in the header and are stacked on the first screen, so straight
   lines would cross. "John the" clears the way, the rest shrinks and moves over, and only
   then does the rest rise. The numbers come from a search over every title at eleven window
   sizes, for the smoothest routes on which no two words touch and the line under the title
   isn't covered as a jump scrolls the page. The rest shrinks and moves over as one, or the
   space inside "puzzle maker" would open and close. The way back is the same routes in
   reverse, so it is just as clear, and so is turning back anywhere along them. */
const JOHN: Route = {
  x: curve(1, 1.35, 0.35),
  y: curve(1.5, 1.35, 0.67),
  size: curve(1, 3, 0.5),
};
const OVER = curve(1, 1.07, 0.51);
const REST: Route = { x: OVER, y: curve(3.4, 2.2, 0.84), size: OVER };
/** How much is left at a time from 0 to 1. It gets going within two frames and lands softly. */
const left = (time: number) => (1 - time ** 1.25) ** 1.8;
/** Where the tops of the letters are in their box. */
const TOPS = 0.14;

declare global {
  interface DocumentEventMap {
    "title:landed": Event;
  }
}

function boxOf({ node, from, to }: Spot): Box {
  const range = document.createRange();
  range.setStart(node, from);
  range.setEnd(node, to);
  const { left, top, width, height } = range.getBoundingClientRect();
  return { left, top, width, height };
}

const mix = (from: number, to: number, at: number) => from + (to - from) * at;

/** The words shrink toward the tops of their letters, and `y` moves those. */
function along(from: Box, to: Box, route: Route, at: number): Box {
  const height = mix(from.height, to.height, route.size(at));
  const tops = mix(
    from.top + from.height * TOPS,
    to.top + to.height * TOPS,
    route.y(at),
  );
  return {
    left: mix(from.left, to.left, route.x(at)),
    top: tops - height * TOPS,
    width: mix(from.width, to.width, route.size(at)),
    height,
  };
}

const down = (box: Box, by: number): Box => ({ ...box, top: box.top + by });

/** How much of a word is in this typeface, when the flight is `at` of the way. */
function worn(face: Copy["face"], at: number) {
  if (face === "both") return 1;
  const turned = (at - TURN_FROM) / (TURN_TO - TURN_FROM);
  const end = Math.max(0, Math.min(1, turned));
  return face === "end" ? end : 1 - end;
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

/** `nameOf` finds the title's own name in the header, hidden while the header has another.
    `onLeave` runs as the title leaves for the header or starts back from it. */
export function startFlight(
  bar: HTMLElement,
  {
    nameOf,
    onLeave,
  }: {
    nameOf: () => HTMLElement;
    onLeave: (to: "header" | "first screen") => void;
  },
) {
  const root = document.documentElement;
  const john = document.querySelector<HTMLElement>("[data-title-john]")!;
  /** What the copies are in: fixed to the window, or part of the page. */
  const air = document.createElement("div");
  air.setAttribute("aria-hidden", "true");
  air.style.cssText =
    "top:0;left:0;z-index:21;width:0;height:0;pointer-events:none";
  let copies: Copy[] = [];
  /** The name the copies fly to, or from. */
  let name = nameOf();
  let fades: Animation[] = [];
  let goal: 0 | 1 = 0;
  /** How far along the flight is at each of its points. */
  let legs = [0, 0];
  /** Counts flights, so one that was turned back can't land. */
  let turn = 0;
  let width = window.innerWidth;

  /** How far the page has scrolled. A bounce past the top takes the header with it. */
  const scrolled = () => Math.max(0, window.scrollY);
  const inPage = () => air.style.position === "absolute";

  function makeCopies() {
    const words = document.querySelectorAll(
      `[data-scene="${root.dataset.title}"] .title-mark`,
    );
    name = nameOf();
    let after: Spot | undefined;
    for (const source of [john, ...words]) {
      const word = source.textContent!.trim();
      const start = find(source, word);
      const end = find(name, word, after);
      if (!start || !end) continue;
      after = end;
      const from = getComputedStyle(source);
      const to = getComputedStyle(end.node.parentElement!);
      const faces =
        from.fontFamily === to.fontFamily
          ? ([["both", from]] as const)
          : ([
              ["start", from],
              ["end", to],
            ] as const);
      for (const [face, style] of faces) {
        const el = document.createElement("span");
        el.textContent = word;
        el.style.cssText =
          "position:absolute;left:0;top:0;line-height:1;white-space:nowrap;transform-origin:0 0;will-change:transform,opacity";
        for (const property of COPIED) el.style[property] = style[property];
        air.append(el);
        const box = { left: 0, top: 0, width: 0, height: 0 };
        copies.push({
          el,
          box,
          start,
          end,
          startColor: from.color,
          endColor: to.color,
          face,
          path: [box, box],
          there: [1, 1],
        });
      }
    }
    if (!copies.length) return;
    air.style.position = "fixed";
    document.body.append(air);
    for (const copy of copies) {
      const text = copy.el.firstChild as Text;
      copy.box = boxOf({ node: text, from: 0, to: text.length });
    }
  }

  /** Where the words are in the header, once they are still. */
  function measureEnds() {
    const { hidden } = name;
    name.hidden = false;
    for (const slide of name.getAnimations({ subtree: true })) slide.finish();
    const ends = copies.map(({ end }) => boxOf(end));
    name.hidden = hidden;
    return ends;
  }

  /** How much of a word the header shows. It can be on its way in. */
  function inHeader({ end }: Copy) {
    let seen = name.hidden ? 0 : 1;
    for (let el = end.node.parentElement!; seen && name.contains(el);) {
      seen *= Number(getComputedStyle(el).opacity);
      el = el.parentElement!;
    }
    return seen;
  }

  /** What a list with one entry for each point of the flight comes to now. */
  function now<T>(points: T[], blend: (a: T, b: T, at: number) => T): T {
    const time = copies[0].flight?.effect?.getComputedTiming().progress ?? 0;
    const at = time * (points.length - 1);
    const i = Math.min(Math.floor(at), points.length - 2);
    return blend(points[i], points[i + 1], at - i);
  }

  /** Where a copy is now, in the window. */
  function placeOf({ path }: Copy): Box {
    const box = now(path, (a, b, at) => ({
      left: mix(a.left, b.left, at),
      top: mix(a.top, b.top, at),
      width: mix(a.width, b.width, at),
      height: mix(a.height, b.height, at),
    }));
    return inPage() ? down(box, -scrolled()) : box;
  }

  function move({ box }: Copy, to: Box) {
    const x = to.width / box.width;
    const y = to.height / box.height;
    return `translate(${to.left - box.left * x}px, ${to.top - box.top * y}px) scale(${x}, ${y})`;
  }

  function fly() {
    const flown = copies.length > 0;
    if (!flown) makeCopies();
    if (!copies.length) return finish();
    const were = flown ? copies.map(placeOf) : undefined;
    const leg = flown ? now(legs, mix) : 1 - goal;
    const shown = copies.map((copy) =>
      flown ? now(copy.there, mix) : goal ? 1 : inHeader(copy),
    );
    const starts = copies.map(({ start }) => boxOf(start));
    const ends = measureEnds();
    const shift = goal ? 0 : scrolled();
    // A quick scroll carries the title off the top before it leaves. It then starts level
    // with its place in the header.
    const drop = goal ? Math.max(0, ends[0].top - starts[0].top) : 0;
    const colors = copies.map(({ el, startColor, endColor }) =>
      flown ? getComputedStyle(el).color : goal ? startColor : endColor,
    );
    const barWas = getComputedStyle(bar).opacity;
    /** The header has another name, so the words only fade. */
    const lost = goal === 1 && name.hidden;

    air.style.position = goal ? "fixed" : "absolute";
    fades.forEach((fade) => fade.cancel());
    fades = [];
    const points = Array.from({ length: POINTS + 1 }, (_, i) =>
      left(i / POINTS),
    );
    legs = points.map((left) => (lost ? leg : mix(goal, leg, left)));
    // Turning back is a shorter way.
    const duration = lost
      ? BAR_MS
      : FLIGHT_MS * mix(0.5, 1, Math.abs(goal - leg));
    const flight = { duration, fill: "both" } as const;
    copies.forEach((copy, i) => {
      const { el, face, startColor, endColor } = copy;
      const route = copy.start === copies[0].start ? JOHN : REST;
      const from = down(starts[i], shift + drop);
      const to = down(ends[i], shift);
      copy.path = legs.map((at) => along(from, to, route, at));
      // The page has moved since the last flight set off, so its route is a little off this
      // one. That goes away along the way.
      if (were) {
        const was = down(were[i], shift);
        const is = along(from, to, route, leg);
        copy.path = copy.path.map((box, point) => ({
          left: box.left + (was.left - is.left) * points[point],
          top: box.top + (was.top - is.top) * points[point],
          width: box.width + (was.width - is.width) * points[point],
          height: box.height + (was.height - is.height) * points[point],
        }));
      }
      const fade = lost ? VANISH_MS : APPEAR_MS;
      copy.there = points.map((_, point) => {
        const time = (duration * point) / POINTS;
        return mix(shown[i], lost ? 0 : 1, Math.min(1, time / fade));
      });
      const last = copy.flight;
      copy.flight = el.animate(
        {
          transform: copy.path.map((box) => move(copy, box)),
          opacity: copy.there.map((there, point) =>
            String(there * worn(face, legs[point])),
          ),
        },
        flight,
      );
      last?.cancel();
      const color = goal ? endColor : startColor;
      el.style.color = color;
      if (colors[i] !== color)
        fades.push(el.animate({ color: [colors[i], color] }, flight));
    });
    fades.push(
      bar.animate(
        { opacity: [barWas, String(goal)] },
        { duration: BAR_MS, easing: "ease-out", fill: "both" },
      ),
    );
    root.setAttribute("data-flying", "");
    name.setAttribute("data-flown", "");
    root.setAttribute("data-lifted", "");

    const mine = ++turn;
    void Promise.allSettled(copies.map(({ flight }) => flight!.finished)).then(
      () => {
        if (mine === turn) finish();
      },
    );
  }

  /** Puts everything where it ends up, now. */
  function finish() {
    turn++;
    bar.style.setProperty("--landed", String(goal));
    root.toggleAttribute("data-lifted", goal === 1);
    root.removeAttribute("data-flying");
    name.removeAttribute("data-flown");
    for (const animation of fades) animation.cancel();
    fades = [];
    copies = [];
    air.replaceChildren();
    air.remove();
    document.dispatchEvent(new Event("title:landed"));
  }

  function go(to: 0 | 1, instant = false) {
    goal = to;
    far = window.scrollY;
    bar.inert = !goal;
    root.toggleAttribute("data-docked", goal === 1);
    onLeave(goal ? "header" : "first screen");
    const landing = !settled && far > window.innerHeight / 2;
    if (instant || reducedMotion() || landing) finish();
    else fly();
  }

  /** The page has loaded. Until then a link to the middle of it, or a reload there, may
      still move it a long way. Nobody scrolled, so the title is simply in the header. */
  let settled = false;
  const settle = () =>
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        settled = true;
      }),
    );
  if (document.readyState === "complete") settle();
  else window.addEventListener("load", settle, { once: true });

  /** The furthest the page has been the other way since the title last set off. */
  let far = 0;
  function wanted(stopped: boolean): 0 | 1 {
    const y = window.scrollY;
    if (headingFor() === "section") return 1;
    far = goal ? Math.max(far, y) : Math.min(far, y);
    if (goal) {
      const back = stopped && y <= RETURN_AT && far - y >= TURNED;
      return y <= 1 || back ? 0 : 1;
    }
    return y - Math.max(0, far) > LEAVE_AT ? 1 : 0;
  }
  const check = (stopped: boolean) => {
    const to = wanted(stopped);
    if (to !== goal) go(to);
  };
  let stopping = 0;
  window.addEventListener(
    "scroll",
    () => {
      window.clearTimeout(stopping);
      check(false);
      if (goal && window.scrollY <= RETURN_AT)
        stopping = window.setTimeout(check, STOPPED_MS, true);
    },
    { passive: true },
  );
  document.addEventListener("jump:start", () => check(false));
  document.addEventListener("jump:end", () => {
    // Stopped before it got away from the top, the title goes back.
    far = Infinity;
    check(true);
  });
  // Only a new width moves the words. A phone's own bars also resize the window as they
  // come and go, in the middle of nearly every flight.
  window.addEventListener("resize", () => {
    if (window.innerWidth === width) return;
    width = window.innerWidth;
    if (copies.length) finish();
  });
  // Another title was picked, so these words are the wrong ones.
  document.addEventListener("title:change", () => {
    if (copies.length) finish();
  });
  go(wanted(false), true);
}
