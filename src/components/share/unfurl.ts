/* unfurl's own pieces on the puzzle maker's card: the board on his phone, and what is
   behind him. The shapes, colors, arrow, and rings are the game's. */
import type { Letter } from "../../data/share";
import { readBoard, readMoves, tap } from "../sections/hood/math/board";
import { outlines } from "../sections/hood/math/shapes";
import { at, n } from "./art";

/* The circle, the diamond, and the octagon, each with its color and its arrow's. */
const COLORS = [
  ["#c82f41", "#ffffff"],
  ["#30527d", "#ffffff"],
  ["#e8bd1c", "#231b14"],
];
const RING = "#231b14";
const ARROW = "M0 5V-5M-4 -1.200L0 -5 4 -1.200";

/** One node, in a box 100 across. */
export const node = (shape: number, turns: number, fill: string, on: string) =>
  `<path fill="${fill}" d="${outlines[shape]}"/><path transform="translate(50 50) rotate(${turns * 90}) scale(3.140)" fill="none" stroke="${on}" stroke-width="1.750" stroke-linecap="round" stroke-linejoin="round" d="${ARROW}"/>`;
/* The game's ring around a node a chain has reached. The tapped one's is thicker. */
const ring = (shape: number, tapped: boolean) =>
  `<path transform="translate(50 50) scale(${tapped ? 1.2 : 1.17}) translate(-50 -50)" fill="none" stroke="${RING}" stroke-width="${tapped ? 9 : 5}" stroke-linejoin="round" d="${outlines[shape]}"/>`;

/* What is on the phone, a character a node (hood/math/board.ts).
   A: the board in the site's own drawing (drawings/puzzle/board.webp).
   B: a board made up for the card, one tap in. D1 turns right, and its color runs along
      the bottom, up, and out at the top right.
   C: the same board three taps later, all one color. */
const PHONES: Record<Letter, { start: string; taps?: string; chain?: true }> = {
  A: { start: "cxy2cbczbx52z2z5" },
  B: { start: "410425za02bycc4b", taps: "rD1", chain: true },
  C: { start: "410425za02bycc4b", taps: "rD1 rA1 lB3 rA4" },
};
/** The board on the phone, `size` across. */
export function board(x: number, y: number, size: number, which: Letter = "A") {
  const { start, taps, chain } = PHONES[which];
  const nodes = readBoard(start);
  const moves = taps ? readMoves(taps) : [];
  let reached: number[] = [];
  for (const move of moves) reached = [...tap(nodes, move)];
  const cell = size / (4 + 3 * 0.28);
  return nodes
    .map(({ shape, turns }, i) =>
      at(
        x + (i % 4) * cell * 1.28,
        y + Math.floor(i / 4) * cell * 1.28,
        cell / 100,
        (chain && reached.includes(i) ? ring(shape, i === reached[0]) : "") +
          node(shape, turns, COLORS[shape][0], COLORS[shape][1]),
      ),
    )
    .join("");
}

/* The seal, 48 across: four discs in a ring, each with its arrow cut out. */
const SEAL = [
  [15, 11],
  [37, 15],
  [33, 37],
  [11, 33],
];
export const seal = (color: string, gap: string) =>
  SEAL.map(
    ([x, y], i) =>
      `<g transform="translate(${x} ${y}) rotate(${i * 90})"><circle r="10" fill="${color}"/><path d="M-5 0H5M1.200 -4L5 0 1.200 4" fill="none" stroke="${gap}" stroke-width="2.800" stroke-linecap="round" stroke-linejoin="round"/></g>`,
  ).join("");

/** One of the shapes with nothing on it, its middle at x and y. */
export const shape = (
  which: number,
  x: number,
  y: number,
  across: number,
  fill: string,
) =>
  `<path transform="translate(${n(x - across / 2)} ${n(y - across / 2)}) scale(${across / 100})" fill="${fill}" d="${outlines[which]}"/>`;
