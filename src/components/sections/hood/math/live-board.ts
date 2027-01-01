/* A board on the page that turns node by node. */
import { reducedMotion } from "../../../../lib/motion";
import { nodeName, readBoard, rewound, tap, winner, type Move } from "./board";

export type LiveBoard = ReturnType<typeof liveBoard>;

export function liveBoard(root: HTMLElement) {
  const code = root.dataset.board!;
  const nodes = [...root.querySelectorAll<HTMLButtonElement>("button")];
  let board = readBoard(code);
  const lit = nodes.filter((node) => "reached" in node.dataset);
  let clean = true;
  /** Goes up on every reset, so whatever was still playing knows to stop. */
  let run = 0;
  /** Lets go of whatever is being held still. */
  let release: (() => void) | null = null;
  let held: Promise<void> | null = null;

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
    while (held) await held;
    return mine === run;
  };
  const reset = () => {
    run++;
    if (clean) return;
    clean = true;
    board = rewound(board, code);
    nodes.forEach((_, i) => paint(i));
    unmark();
    lit.forEach((node) => (node.dataset.reached = ""));
  };

  return {
    root,
    nodes,
    wait,
    reset,
    shapeAt: (i: number) => board[i].shape,
    winner: () => winner(board),
    /** Holds what is playing where it is, or lets it carry on. */
    hold(on: boolean) {
      if (on) held ??= new Promise((done) => (release = done));
      else {
        held = null;
        release?.();
      }
    },
    /** Resets, and waits for the nodes to get back if any had moved. */
    async fresh() {
      const still = clean;
      reset();
      return wait(still ? 0 : 450);
    },
    /** Plays a tap, `pace` ms a turn. False if the board was reset before it ended. With
        reduced motion it goes straight to the end, unless it is played `inSteps`. */
    async play(
      move: Move,
      pace: number | ((turn: number) => number),
      onTurn?: (turn: number) => void,
      inSteps = false,
    ) {
      let turn = 0;
      clean = false;
      unmark();
      for (const i of tap(board, move)) {
        paint(i);
        nodes[i].dataset.reached = "";
        onTurn?.(++turn);
        if (reducedMotion() && !inSteps) continue;
        const ms = typeof pace === "number" ? pace : pace(turn);
        if (!(await wait(ms))) return false;
      }
      return true;
    },
  };
}
