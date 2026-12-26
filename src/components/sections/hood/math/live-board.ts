/* A board on the page that turns node by node. */
import { reducedMotion } from "../../../../lib/motion";
import { nodeName, readBoard, rewound, tap, winner, type Move } from "./board";

export type LiveBoard = ReturnType<typeof liveBoard>;

export function liveBoard(root: HTMLElement) {
  const code = root.dataset.board!;
  const nodes = [...root.querySelectorAll<HTMLButtonElement>("button")];
  let board = readBoard(code);
  let clean = true;
  /** Goes up on every reset, so whatever was still playing knows to stop. */
  let run = 0;

  const paint = (i: number) => {
    nodes[i].dataset.shape = String(board[i].shape);
    nodes[i].style.setProperty("--turn", `${board[i].turns * 90}deg`);
    nodes[i].setAttribute("aria-label", nodeName(board[i], i));
  };
  const unmark = () =>
    nodes.forEach((node) => node.removeAttribute("data-reached"));

  /** Waits, then says whether the board is still on the same run. */
  const wait = async (ms: number) => {
    const mine = run;
    await new Promise((done) => setTimeout(done, ms));
    return mine === run;
  };
  const reset = () => {
    run++;
    if (clean) return;
    clean = true;
    board = rewound(board, code);
    nodes.forEach((_, i) => paint(i));
    unmark();
  };

  return {
    root,
    nodes,
    wait,
    reset,
    shapeAt: (i: number) => board[i].shape,
    winner: () => winner(board),
    /** Resets, and waits for the nodes to get back if any had moved. */
    async fresh() {
      const still = clean;
      reset();
      return wait(still ? 0 : 450);
    },
    /** Plays a tap, `pace` ms a turn. False if the board was reset before it ended. */
    async play(move: Move, pace: number, onTurn?: () => void) {
      clean = false;
      unmark();
      for (const i of tap(board, move)) {
        paint(i);
        nodes[i].dataset.reached = "";
        onTurn?.();
        if (!reducedMotion() && !(await wait(pace))) return false;
      }
      return true;
    },
  };
}
