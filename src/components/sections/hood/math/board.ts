/* The rules of unfurl, as far as the cards need them. Sixteen nodes in rows of four, each
   with a color and an arrow. A tap turns one node a quarter turn. The node its arrow then
   points to takes the color and turns the same way, and so on, until an arrow points off
   the board or every node has the one color. */
import { shapes, type Shape } from "../../../../data/mathematics";

export const SIDE = 4;
/** A board is one character a node: four for each color, pointing up, right, down, left. */
const CODES = "012345abcxyz";
const STEPS = [
  [-1, 0],
  [0, 1],
  [1, 0],
  [0, -1],
];
const POINTS = ["up", "right", "down", "left"];

export interface Node {
  shape: Shape;
  /** Quarter turns to the right of up. It keeps counting, so a node never spins back. */
  turns: number;
}
export type Board = Node[];
export type Way = 1 | -1;
export interface Move {
  node: number;
  way: Way;
}

const mod = (n: number, by: number) => ((n % by) + by) % by;

export const readBoard = (code: string): Board =>
  [...code].map((char) => {
    const at = CODES.indexOf(char);
    return { shape: Math.floor(at / 4) as Shape, turns: at % 4 };
  });

/** "rB2 lA1" is B2 turned right, then A1 turned left. */
export const readMoves = (line: string): Move[] =>
  line.split(" ").map(([way, row, column]) => ({
    node: "ABCD".indexOf(row) * SIDE + Number(column) - 1,
    way: way === "r" ? 1 : -1,
  }));

/** The color that covers the board, or null. */
export const winner = (board: Board) =>
  board.every(({ shape }) => shape === board[0].shape) ? board[0].shape : null;

/** Plays a tap on the board itself, and hands back each node as it turns. */
export function* tap(board: Board, { node, way }: Move) {
  const { shape } = board[node];
  let row = Math.floor(node / SIDE);
  let column = node % SIDE;
  while (row >= 0 && row < SIDE && column >= 0 && column < SIDE) {
    const i = row * SIDE + column;
    board[i].shape = shape;
    board[i].turns += way;
    yield i;
    if (winner(board) !== null) return;
    const [down, right] = STEPS[mod(board[i].turns, 4)];
    row += down;
    column += right;
  }
}

/** The start of `board` again, with each node turning the short way back to it. */
export const rewound = (board: Board, code: string): Board =>
  readBoard(code).map(({ shape, turns }, i) => {
    const now = board[i].turns;
    return { shape, turns: now + mod(turns - now + 1, 4) - 1 };
  });

export const nodeName = ({ shape, turns }: Node, i: number) =>
  `Row ${Math.floor(i / SIDE) + 1}, column ${(i % SIDE) + 1}, ${shapes[shape]}, pointing ${POINTS[mod(turns, 4)]}`;
