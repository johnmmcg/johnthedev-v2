/* The lead card, still being chosen. In front, a launch in speech bubbles behind him: a
   list with every box checked, a flag, and a rocket (M1 to M3 are what goes with them).
   On the back, five lines that come in on their own and leave together, down and to the
   right, four ways (S1 to S4) and in four sets of colors (C1 to C4). */
import type { Picks } from "../../data/share";
import {
  at,
  dot,
  INK,
  line,
  mix,
  n,
  PAPER,
  plate,
  type Tone,
  type Where,
} from "./art";

// ---------- the front ----------
type Side = 1 | -1;
/* Two sizes of bubble, with the same round corners. */
const BIG = [272, 204] as const;
const SMALL = [184, 138] as const;
const ROUND = 62;
/** A speech bubble, and a tail 38 more. The tail is `tail` along and points right (1) or
    left (-1). */
const bubble = (
  [w, h]: readonly [number, number],
  tail: number,
  side: Side,
  on: string,
) => {
  const r = ROUND;
  const [near, far] = [tail - 26 * side, tail + 26 * side];
  return (
    plate(w, h, r, on) +
    `<path fill="${on}" d="M${near} ${h - 6}V${h}Q${tail - 6 * side} ${h + 28} ${tail + 34 * side} ${h + 38}Q${tail + 14 * side} ${h + 18} ${far} ${h}V${h - 6}Z"/>`
  );
};

/* What is in them. Each is around its own middle, 0 0: the first two are about 130 tall
   for a big bubble, and the rest are about 80 for a small one. */
type Piece = (tone: Tone) => string;
/** A list with every box checked. */
const list: Piece = ({ on, off }) =>
  [-50, 0, 50]
    .map(
      (y, i) =>
        plate(40, 40, 11, off, -86, y - 20) +
        line(`M-76 ${y + 1}L-69 ${y + 8} -56 ${y - 7}`, on, 8) +
        line(`M-24 ${y}H${[78, 46, 64][i]}`, off, 14),
    )
    .join("");
/** A rocket on its way. */
const rocket: Piece = ({ on, off }) =>
  `<g transform="translate(14 -12) rotate(45) scale(0.92)"><g fill="${off}" stroke="${off}" stroke-width="8" stroke-linejoin="round">` +
  `<path d="M0 -84C36 -60 50 -22 37 26H-37C-50 -22 -36 -60 0 -84Z"/>` +
  `<path d="M-54 -2C-72 12 -76 32 -72 56L-48 38ZM54 -2C72 12 76 32 72 56L48 38Z"/>` +
  `<path d="M-19 47H19C19 62 9 74 0 84C-9 74 -19 62 -19 47Z"/></g>` +
  dot(0, -24, 16, on) +
  "</g>";
const pole = (x: number, off: string) => line(`M${x} 41V-41`, off, 12);
/** A flag with a notch in its end. */
const flag: Piece = ({ off }) =>
  pole(-35, off) +
  `<path fill="${off}" stroke="${off}" stroke-width="8" stroke-linejoin="round" d="M-18 -39H42L29 -14 42 11H-18Z"/>`;
/** The flag at the finish. */
const finish: Piece = ({ on, off }) =>
  pole(-37, off) +
  plate(68, 54, 7, off, -24, -44) +
  [0, 1, 2]
    .flatMap((row) =>
      [0, 1, 2, 3].map((col) =>
        (row + col) % 2
          ? plate(14, 14, 1.5, on, -18 + col * 14, -38 + row * 14)
          : "",
      ),
    )
    .join("");
const typing: Piece = ({ off }) =>
  [-40, 0, 40].map((x) => dot(x, 0, 12, off)).join("");
const question: Piece = ({ off }) =>
  line("M-20 -20C-20 -44 20 -44 20 -19C20 -2 0 -2 0 14", off, 13) +
  dot(0, 35, 8.5, off);

/* The two small ones, left and right. */
const UNDER: Record<Picks["lead"], readonly [Piece, Piece]> = {
  M1: [flag, typing],
  M2: [flag, finish],
  M3: [question, flag],
};
export function leadFront(look: Picks["lead"], where: Where, field: string) {
  const tone = { on: mix(field, INK, 0.14), off: field };
  const say = (
    [w, h]: readonly [number, number],
    tail: number,
    side: Side,
    piece: Piece,
    scale = 1,
  ) =>
    bubble([w, h], tail, side, tone.on) + at(w / 2, h / 2, scale, piece(tone));
  /* The right side mirrors the left. */
  if (where === "card") {
    const [left, right] = UNDER[look];
    return (
      at(42, 440, 1, say(BIG, 184, 1, list)) +
      at(686, 440, 1, say(BIG, 88, -1, rocket)) +
      at(58, 676, 1, say(SMALL, 88, -1, left)) +
      at(758, 676, 1, say(SMALL, 96, 1, right))
    );
  }
  const row: [Piece, number][] =
    look === "M2"
      ? [
          [list, 1],
          [flag, 1.5],
          [finish, 1.5],
          [rocket, 1],
        ]
      : [
          [list, 1],
          [flag, 1.5],
          [rocket, 1],
        ];
  const [scale, gap] = row.length === 4 ? [0.42, 14] : [0.55, 20];
  return row
    .map(([piece, big], i) =>
      at(
        50 + i * (BIG[0] * scale + gap),
        406 - BIG[1] * scale,
        scale,
        say(BIG, 88, -1, piece, big),
      ),
    )
    .join("");
}

// ---------- the back ----------
const COLORS: Record<Picks["leadColors"], readonly string[]> = {
  /* Blue, yellow, paper, pink, and navy. */
  C1: ["#a9c6ee", "#f4cf5b", PAPER, "#f4a6a0", "#30527d"],
  /* The colors of the other five on the first screen. */
  C2: ["#f4cf5b", "#f4a6a0", PAPER, "#a9c6ee", "#b9703a"],
  /* The card's own green, from pale to deep. */
  C3: [PAPER, "#cdebd9", "#94d3b3", "#2f7d5b", "#1b4a37"],
  /* Warm, from cream to brick. */
  C4: ["#fff3d6", "#f4cf5b", "#ef9f5a", "#d9583f", "#7a2532"],
};
/* Five lines, 34 wide and 42 apart once they are together. Each formation gives the path
   of one, the outside one first. The band is 840 by 386. */
const APART = 42;
const LINES: Record<Picks["leadBack"], (i: number) => string> = {
  /* Down from the top, one at a time, and the inside one from the left. */
  S1: (i) => {
    const r = 64 + (4 - i) * APART;
    const y = 390 - r;
    const turn = 120 + i * 40;
    const x = 372 - i * 108;
    const start =
      i === 4
        ? `M-20 ${y}`
        : `M${x} -20V${y - turn}A${turn} ${turn} 0 0 0 ${x + turn} ${y}`;
    return `${start}H538A${r} ${r} 0 0 1 ${538 + r} 390V420`;
  },
  /* In from the left, spread out, and gathered before the turn. */
  S2: (i) => {
    const r = 64 + (4 - i) * APART;
    const from = 42 + i * 76;
    const y = 42 + i * APART;
    return `M-20 ${from}H70C230 ${from} 250 ${y} 410 ${y}H548A${r} ${r} 0 0 1 ${548 + r} ${y + r}V420`;
  },
  /* In from the left, and all down at once on the slant. */
  S3: (i) => {
    const y = 43 + i * 75;
    const x = y + 284 - (i - 2) * APART * Math.SQRT2;
    const r = 34;
    return `M-20 ${y}H${n(x - r)}Q${n(x)} ${y} ${n(x + r * 0.7)} ${n(y + r * 0.7)}L${n(x + 460)} ${y + 460}`;
  },
  /* Each starts somewhere of its own, and they round one wide bend. */
  S4: (i) => {
    const r = 118 + (4 - i) * 50;
    const x = [44, 250, 120, 330, 190][i];
    return `M${x} ${400 - r}H452A${r} ${r} 0 0 1 ${452 + r} 400V430`;
  },
};
export const leadBand = (
  look: Picks["leadBack"],
  colors: Picks["leadColors"],
) =>
  `<g fill="none" stroke-linecap="round" stroke-width="${look === "S4" ? 40 : 34}">${COLORS[
    colors
  ]
    .map((color, i) => `<path stroke="${color}" d="${LINES[look](i)}"/>`)
    .join("")}</g>`;
