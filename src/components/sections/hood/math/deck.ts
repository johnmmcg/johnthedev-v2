/* Runs the deck of cards: one in front, turned over by a tap if it has a back, changed by the arrows, the
   dots, a swipe, or the arrow keys while the focus is inside. index.astro loads this when
   the deck is about to be seen. */
import { showLabel } from "../../../../lib/demo";
import { startLean } from "../../../../lib/lean";
import { reducedMotion } from "../../../../lib/motion";
import { drawField } from "./field";
import { startToy } from "./toys";

/** How far a finger has to travel to count as a swipe. */
const SWIPE = 44;
const CHANGE_MS = 1000;
const TURN_MS = 640;

const over = (animations: Animation[]) =>
  Promise.allSettled(animations.map(({ finished }) => finished));

/** Scrolls until nothing covers the card's board: the tabs over it, or the controls under
    it. The rest of the card comes too when there is room. */
function uncover(card: HTMLElement, controls: HTMLElement) {
  const board = card.querySelector("[data-board]")!.getBoundingClientRect();
  const { bottom: end, right } = card.getBoundingClientRect();
  const under = controls.getBoundingClientRect();
  const high =
    document.querySelector("[data-strip]")!.getBoundingClientRect().bottom + 12;
  const low = (under.left < right ? under.top : window.innerHeight) - 12;
  const top = board.top - high;
  const bottom = (end - board.top < low - high ? end : board.bottom) - low;
  const by = top < 0 ? top : Math.max(0, Math.min(top, bottom));
  if (!by) return;
  window.scrollBy({
    top: by,
    behavior: reducedMotion() ? "instant" : "smooth",
  });
}

export function startDeck(root: HTMLElement) {
  const all = (name: string) => [
    ...root.querySelectorAll<HTMLElement>(`[data-${name}]`),
  ];
  const [stage] = all("stage");
  const [status] = all("status");
  const dots = all("dot");
  const controls = all("for");
  const cards = all("card").map((card, i) => {
    const [front, back = null] =
      card.querySelectorAll<HTMLElement>("[data-side]");
    const flip = front.parentElement!;
    const button = controls[i].querySelector<HTMLElement>("[data-turn]");
    const reset = startToy(card, controls[i]);
    return { card, flip, front, back, button, reset };
  });

  let at = 0;
  let turned = false;
  let moving = false;
  let next: (() => void) | null = null;

  const animate = async (run: () => Promise<unknown>) => {
    moving = true;
    await run();
    moving = false;
    const then = next;
    next = null;
    then?.();
  };

  /** Turns the front card over, or back. */
  const turn = async () => {
    const { card, flip, front, back, button } = cards[at];
    if (!back || !button) return;
    turned = !turned;
    card.toggleAttribute("data-turned", turned);
    showLabel(button, turned ? "back" : "why");
    if (reducedMotion()) return;
    const timing = {
      duration: TURN_MS,
      easing: "cubic-bezier(.45, 0, .25, 1)",
    };
    const angles = [0, 180].map(
      (deg) => `perspective(87rem) rotateY(${deg}deg)`,
    );
    // Each side is hidden by hand. With preserve-3d, a card that leans behind its own plane
    // can't be tapped in Chromium.
    const seen = ["visible", "visible", "hidden", "hidden"];
    const offset = [0, 0.5, 0.5, 1];
    const unseen = seen.toReversed();
    await over([
      flip.animate(
        { transform: turned ? angles : angles.toReversed() },
        timing,
      ),
      front.animate({ visibility: turned ? seen : unseen, offset }, timing),
      back.animate({ visibility: turned ? unseen : seen, offset }, timing),
    ]);
  };

  /** The front card slides off to the left and goes under. Going back, the one before it
      comes out from under the same way. */
  const change = async (to: number, way: 1 | -1) => {
    if (turned) await turn();
    const [from, into] = [cards[at], cards[to]];
    at = to;
    from.reset();
    into.card.toggleAttribute("data-current", true);
    controls.forEach((panel, i) =>
      panel.toggleAttribute("data-current", i === to),
    );
    dots.forEach((dot, i) => {
      if (i === to) dot.setAttribute("aria-current", "true");
      else dot.removeAttribute("aria-current");
    });
    status.textContent = `Card ${to + 1} of ${cards.length}, ${into.card.dataset.name}`;
    if (!reducedMotion()) {
      const easing = "cubic-bezier(.37, 0, .63, 1)";
      const rest = { transform: "none", easing };
      const out = {
        transform: "translateX(-112%) rotate(-5deg) scale(.94)",
        offset: 0.5,
        easing,
      };
      const [start, end] = way === 1 ? [2, 0] : [0, 2];
      const mover = way === 1 ? from : into;
      await over([
        mover.card.animate(
          [
            { ...rest, zIndex: start },
            { ...out, zIndex: start },
            { ...out, zIndex: end },
            { ...rest, zIndex: end },
          ],
          CHANGE_MS,
        ),
      ]);
    }
    from.card.removeAttribute("data-current");
  };

  const go = (to: number, way: 1 | -1 = to > at ? 1 : -1) => {
    if (moving) next = () => go(to, way);
    else if (to !== at) void animate(() => change(to, way));
  };
  const step = (way: 1 | -1) =>
    go((at + way + cards.length) % cards.length, way);
  const turnOver = () => {
    if (moving || !cards[at].back) return;
    void animate(turn);
    const { title, why } = cards[at].card.dataset;
    if (turned) status.textContent = `${title}. ${why}`;
  };

  cards.forEach(({ card, front, back, button }, i) => {
    [front, back].forEach((side, isBack) => {
      if (!side) return;
      startLean(side.querySelector<HTMLElement>(".lean")!, {
        may: () => i === at && !moving && turned === !!isBack,
      });
    });
    button?.addEventListener("click", turnOver);
    card.addEventListener("click", (event) => {
      if (swiped) return;
      if ((event.target as Element).closest("[data-board]")) {
        uncover(card, controls[i]);
      } else turnOver();
    });
  });
  // Playing the board brings it back to the front, and into view.
  controls.forEach((panel) =>
    panel.addEventListener("click", ({ target }) => {
      if (!(target as Element).closest("[data-press]")) return;
      if (turned) turnOver();
      uncover(cards[at].card, panel);
    }),
  );
  all("previous")[0].addEventListener("click", () => step(-1));
  all("next")[0].addEventListener("click", () => step(1));
  // This button goes away with its card, so the deck takes the focus.
  all("onward")[0].addEventListener("click", () => {
    root.focus({ preventScroll: true });
    step(1);
  });
  dots.forEach((dot, i) => dot.addEventListener("click", () => go(i)));

  root.addEventListener("keydown", (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey)
      return;
    const way = { ArrowRight: 1, ArrowLeft: -1 }[event.key] as
      1 | -1 | undefined;
    // In a set of choices, the arrow keys change the choice.
    if (!way || (event.target as Element).matches("input")) return;
    event.preventDefault();
    event.stopPropagation();
    step(way);
  });

  // A swipe, for fingers. Up and down still scrolls the page, and the press that ends a
  // swipe doesn't turn the card over.
  let swiped = false;
  let finger: { id: number; x: number } | null = null;
  stage.addEventListener("pointerdown", (event) => {
    swiped = false;
    if (event.pointerType === "mouse" || !event.isPrimary) return;
    finger = { id: event.pointerId, x: event.clientX };
  });
  stage.addEventListener("pointercancel", () => (finger = null));
  stage.addEventListener("pointerup", (event) => {
    if (event.pointerId !== finger?.id) return;
    const dx = event.clientX - finger.x;
    finger = null;
    swiped = Math.abs(dx) > 10;
    if (Math.abs(dx) >= SWIPE) step(dx < 0 ? 1 : -1);
  });

  drawField(root.querySelector("canvas")!);
}
