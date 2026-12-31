/* Runs the deck of cards: one in front, turned over by a tap if it has a back, changed by the arrows, the
   dots, a swipe, or the arrow keys while the focus is inside. index.astro loads this when
   the deck is about to be seen. */
import { showLabel } from "../../../../lib/demo";
import { reducedMotion } from "../../../../lib/motion";
import { startPager } from "../../../../lib/pager";
import { turnSides } from "../../../../lib/turn";
import { drawField } from "./field";
import { startToy } from "./toys";

/** How far a finger has to travel to count as a swipe. */
const SWIPE = 44;
const CHANGE_MS = 600;

const over = (animations: Animation[]) =>
  Promise.allSettled(animations.map(({ finished }) => finished));

/** Scrolls until the card's board is in view, clear of the tabs over it. The rest of the
    card comes too when there is room. */
function uncover(card: HTMLElement) {
  const board = card.querySelector("[data-board]")!;
  const behavior = reducedMotion() ? "instant" : "smooth";
  if (card.closest("dialog")) {
    board.scrollIntoView({ block: "nearest", behavior });
    return;
  }
  const box = board.getBoundingClientRect();
  const { bottom: end } = card.getBoundingClientRect();
  const high =
    document.querySelector("[data-strip]")!.getBoundingClientRect().bottom + 12;
  const low = window.innerHeight - 12;
  const top = box.top - high;
  const bottom = (end - box.top < low - high ? end : box.bottom) - low;
  const by = top < 0 ? top : Math.max(0, Math.min(top, bottom));
  if (by) window.scrollBy({ top: by, behavior });
}

export function startDeck(root: HTMLElement) {
  const all = (name: string) => [
    ...root.querySelectorAll<HTMLElement>(`[data-${name}]`),
  ];
  const [stage] = all("stage");
  const [status] = all("status");
  const controls = all("for");
  const cards = all("card").map((card, i) => {
    const [front, back = null] =
      card.querySelectorAll<HTMLElement>("[data-side]");
    const button = controls[i].querySelector<HTMLElement>("[data-turn]");
    const { reset, hold } = startToy(card, controls[i]);
    return { card, front, back, button, reset, hold };
  });

  let at = 0;
  /** The card asked for last. It is ahead of `at` while quick presses wait their turn. */
  let aim = 0;
  let turned = false;
  let moving = false;
  let changing = false;
  /* Pressed while something moves: the card to go to next, and then whether to turn it. */
  let wanted: number | undefined;
  let turnNext = false;

  const animate = async (run: () => Promise<unknown>) => {
    moving = true;
    await run();
    moving = false;
    const to = wanted;
    wanted = undefined;
    if (to !== undefined && to !== at) go(to);
    else if (turnNext) turnOver();
  };

  /** Turns the front card over, or back. */
  const turn = async () => {
    const { card, front, back, button, hold } = cards[at];
    if (!back || !button) return;
    turned = !turned;
    // The board plays on where it was once it is back in view.
    hold(turned);
    card.toggleAttribute("data-turned", turned);
    showLabel(button, turned ? "back" : "why");
    if (reducedMotion()) return;
    const [leaving, arriving] = turned ? [front, back] : [back, front];
    await over(
      turnSides(leaving, arriving, {
        back: !turned,
        depth: "perspective(87rem)",
        away: `${0.7 * leaving.offsetWidth}px`,
      }),
    );
  };

  /** The front card slides off to the left and goes under. Going back, the one before it
      comes out from under the same way. */
  const change = async (to: number, way: 1 | -1) => {
    changing = true;
    if (turned) await turn();
    const [from, into] = [cards[at], cards[to]];
    at = to;
    from.reset();
    into.card.toggleAttribute("data-current", true);
    controls.forEach((panel, i) =>
      panel.toggleAttribute("data-current", i === to),
    );
    pager.mark(to);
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
    changing = false;
  };

  const go = (to: number, way: 1 | -1 = to > at ? 1 : -1) => {
    aim = to;
    if (moving) {
      wanted = to;
      turnNext = false;
    } else if (to !== at) void animate(() => change(to, way));
  };
  const step = (way: 1 | -1) => {
    if (cards[aim + way]) go(aim + way);
  };
  const pager = startPager(
    root,
    (to) => go(to),
    () => aim,
  );
  const turnOver = () => {
    // Pressed while the card is still arriving, it turns once it's there.
    turnNext = changing;
    if (moving || !cards[at].back) return;
    void animate(turn);
    const { title, why } = cards[at].card.dataset;
    if (turned) status.textContent = `${title}. ${why}`;
  };

  cards.forEach(({ card, button }) => {
    button?.addEventListener("click", turnOver);
    card.addEventListener("click", (event) => {
      if (swiped) return;
      if ((event.target as Element).closest("[data-board]")) {
        uncover(card);
      } else turnOver();
    });
  });
  // Playing the board brings it back to the front, and into view.
  controls.forEach((panel) =>
    panel.addEventListener("click", ({ target }) => {
      if (!(target as Element).closest("[data-press]")) return;
      if (turned) turnOver();
      uncover(cards[at].card);
    }),
  );
  // This button goes away with its card, so the deck takes the focus.
  all("onward")[0].addEventListener("click", () => {
    root.focus({ preventScroll: true });
    step(1);
  });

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
