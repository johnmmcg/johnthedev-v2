/* unfurl's mark, moving exactly as the game's loader does. The times and curves are the
   game's own: change them there first.

   A node turns a quarter, then the one its arrow lands on, and so on round the ring. When
   the fourth lands the whole mark turns a quarter while every node turns back on the same
   curve, so the arrows hold still and it ends looking as it began.

   `mark` holds the four nodes, clockwise from the top left, each with one child: its
   disc. */
import { reducedMotion } from "../../../lib/motion";

const STEP_MS = 250;
const TURN_MS = 200;
const PING_MS = 500;
const MARK_MS = 550;
const MARK_EASE = "cubic-bezier(.34, 1.25, .64, 1)";

const deg = (quarters: number) => `${quarters * 90}deg`;

export function puzzleMark(mark: HTMLElement) {
  const nodes = [...mark.children] as HTMLElement[];
  const discs = nodes.map((node) => node.firstElementChild as SVGElement);
  /** Quarter turns so far, of the mark and of each disc. */
  let spun = 0;
  let turned = [0, 0, 0, 0];
  let timers: number[] = [];
  let moves: Animation[] = [];
  let busy = false;
  let next: number | null = null;

  function rest() {
    mark.style.rotate = deg(spun);
    nodes.forEach((node, i) => {
      node.style.rotate = deg(-spun);
      discs[i].style.rotate = deg(turned[i]);
    });
  }
  function rotate(
    el: HTMLElement | SVGElement,
    from: number,
    to: number,
    duration: number,
    easing: string,
  ) {
    moves.push(
      el.animate([{ rotate: deg(from) }, { rotate: deg(to) }], {
        duration,
        easing,
      }),
    );
  }
  function turn(i: number) {
    turned[i]++;
    rotate(discs[i], turned[i] - 1, turned[i], TURN_MS, "ease-in-out");
    moves.push(
      nodes[i].animate(
        [
          { scale: 1, easing: "ease" },
          { scale: 1.05, easing: "ease" },
          { scale: 1 },
        ],
        PING_MS,
      ),
    );
    rest();
  }
  function spin() {
    spun++;
    rotate(mark, spun - 1, spun, MARK_MS, MARK_EASE);
    for (const node of nodes) {
      rotate(node, 1 - spun, -spun, MARK_MS, MARK_EASE);
    }
    rest();
  }

  /** Start the chain at node `i`. A tap during a chain waits for it to end. */
  function play(i: number) {
    if (reducedMotion()) return;
    if (busy) {
      next = i;
      return;
    }
    busy = true;
    moves = [];
    // Counterclockwise from the one tapped. They sit in the same order however far the
    // mark has turned.
    const chain = [0, 1, 2, 3].map((step) => (i - step + 4) % 4);
    turn(chain[0]);
    const spinAt = 3 * STEP_MS + TURN_MS;
    timers = [
      ...chain
        .slice(1)
        .map((node, k) => window.setTimeout(turn, (k + 1) * STEP_MS, node)),
      window.setTimeout(spin, spinAt),
      window.setTimeout(() => {
        busy = false;
        const waiting = next;
        next = null;
        if (waiting !== null) play(waiting);
      }, spinAt + MARK_MS),
    ];
  }

  function reset() {
    timers.forEach(window.clearTimeout);
    for (const move of moves) move.cancel();
    timers = [];
    moves = [];
    busy = false;
    next = null;
    spun = 0;
    turned = [0, 0, 0, 0];
    rest();
  }

  return { play, reset };
}
