/* What each card's board does, and the controls beside it. */
import { lines, says, type CardId } from "../../../../data/mathematics";
import { readMoves, type Way } from "./board";
import { liveBoard, type LiveBoard } from "./live-board";

interface Toy {
  board: LiveBoard;
  count(n: number): void;
  say(line: string): void;
  /** Runs when one of the toy's buttons is pressed. */
  press(name: string, run: () => void): void;
  /** Runs when a node is tapped. */
  tapped(run: (node: number) => void): void;
}

const chain = ({ board, count, say, press }: Toy) => {
  const [move] = readMoves(lines.chain);
  const play = async () => {
    if (!(await board.fresh())) return;
    let turns = 0;
    count(0);
    say(says.chain.running);
    if (await board.play(move, 150, () => count(++turns))) say(says.chain.done);
  };
  press("play", play);
  // Only the circle is a button here, but a near miss plays it too.
  board.root.addEventListener("click", play);
};

const spread = ({ board, count, say, tapped }: Toy) =>
  tapped(async (node) => {
    if (!(await board.fresh())) return;
    const shape = board.shapeAt(node);
    let taps = 0;
    count(0);
    say(says.spread.running(shape));
    while (board.winner() === null) {
      // Some nodes need 99 taps, so it picks up speed.
      const pace = 700 / (12 + taps);
      if (!(await board.play({ node, way: 1 }, pace))) return;
      count(++taps);
      if (!(await board.wait(pace * 2.5))) return;
    }
    say(says.spread.done(shape, taps));
  });

/** Plays a line of moves from the start, and counts them. */
const playLine = async (
  { board, count }: Toy,
  line: string,
  onMove?: (way: Way) => void,
) => {
  if (!(await board.fresh())) return false;
  let moves = 0;
  count(0);
  for (const move of readMoves(line)) {
    onMove?.(move.way);
    if (!(await board.play(move, 110))) return false;
    count(++moves);
    if (!(await board.wait(400))) return false;
  }
  return true;
};

const detour = (toy: Toy) => {
  for (const name of ["short", "long"] as const) {
    toy.press(name, () => {
      toy.say(says.detour[name]);
      void playLine(toy, lines[name]);
    });
  }
};

const loop = ({ board, count, say, tapped }: Toy) =>
  tapped(async (node) => {
    if (!(await board.fresh())) return;
    const shape = board.shapeAt(node);
    count(1);
    if (await board.play({ node, way: 1 }, 110)) say(says.loop.done(shape));
  });

const hardest = (toy: Toy, root: HTMLElement) => {
  const { board, count, say, press, tapped } = toy;
  const ways = [...root.querySelectorAll<HTMLInputElement>("input")];
  const best = readMoves(lines.hardest).length;
  let moves = 0;
  let playing = false;

  tapped(async (node) => {
    if (playing || board.winner() !== null) return;
    playing = true;
    count(++moves);
    const way = ways.find((input) => input.checked)!.value === "1" ? 1 : -1;
    if (!(await board.play({ node, way }, 150))) return;
    playing = false;
    const shape = board.winner();
    if (shape !== null) say(says.hardest.done(shape, moves, moves === best));
  });
  press("show", async () => {
    say(says.hardest.running);
    playing = true;
    const turnTo = (way: Way) =>
      ways.forEach((input) => (input.checked = input.value === String(way)));
    if (!(await playLine(toy, lines.hardest, turnTo))) return;
    playing = false;
    say(says.hardest.done(0, best, true));
  });
  return () => {
    moves = 0;
    playing = false;
  };
};

const toys: Partial<
  Record<CardId, (toy: Toy, root: HTMLElement) => void | (() => void)>
> = { chain, spread, detour, loop, hardest };

/** Wires a card's board to its controls. Gives back a way to put both at the start. */
export function startToy(card: HTMLElement, controls: HTMLElement) {
  const id = card.dataset.card as CardId;
  const start = toys[id];
  if (!start) return () => {};

  const board = liveBoard(card.querySelector<HTMLElement>("[data-board]")!);
  const number = controls.querySelector<HTMLElement>("[data-count]")!;
  const words = controls.querySelector<HTMLElement>("[data-say]")!;
  const count = (n: number) => (number.textContent = String(n));
  const say = (line: string) => (words.textContent = line);
  const press = (name: string, run: () => void) =>
    controls
      .querySelector(`[data-press="${name}"]`)
      ?.addEventListener("click", run);

  const forget = start(
    {
      board,
      count,
      say,
      press,
      tapped: (run) =>
        board.nodes.forEach((node, i) =>
          node.addEventListener("click", () => run(i)),
        ),
    },
    controls,
  );
  const reset = () => {
    board.reset();
    forget?.();
    count(0);
    say(says[id].start);
  };
  press("reset", reset);
  return reset;
}
