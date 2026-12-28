/* The lead card, still being chosen. In front, a launch in speech bubbles behind him: a
   list with every box checked, a flag, and a rocket (M1 to M3 are what goes with them).
   On the back, lines that come from every side of the left, cross, and arrive at one
   target on the right, three ways (T1 to T3) and in four palettes (P1 to P4). */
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
type Palette = readonly [ground: string, ...lines: string[]];
/* What the lines are on, then the lines. The first line's color is the target's too. */
const COLORS: Record<Picks["leadColors"], Palette> = {
  P1: ["#1c4a38", PAPER, "#ff9676", "#f7c85a", "#8fd9b6", "#f6b9c4", PAPER],
  P2: ["#4b1d38", PAPER, "#f29bbb", "#e4537f", "#8fd9b6", "#ffc79b", PAPER],
  P3: ["#203257", PAPER, "#f58b52", "#f4cf5b", "#a9c6ee", "#62b88f", PAPER],
  P4: [
    "#fbf2df",
    "#1f5a43",
    "#ec6a4c",
    "#edb03a",
    "#3d8fa3",
    "#ef9fb0",
    "#1f5a43",
  ],
};

type Corner = readonly [x: number, y: number, round?: number];
/** A line through every corner, each rounded by its own amount or by `round`. */
function track(round: number, ...corners: Corner[]) {
  const toward = ([ax, ay]: Corner, [bx, by]: Corner, far: number) => {
    const part = far / Math.hypot(bx - ax, by - ay);
    return `${n(ax + (bx - ax) * part)} ${n(ay + (by - ay) * part)}`;
  };
  return corners
    .map((corner, i) => {
      const [x, y, r = round] = corner;
      if (!i) return `M${x} ${y}`;
      if (i === corners.length - 1) return `L${x} ${y}`;
      return `L${toward(corner, corners[i - 1], r)}Q${x} ${y} ${toward(corner, corners[i + 1], r)}`;
    })
    .join("");
}
/* Where they all arrive. */
const TARGET = { x: 668, y: 193 };
/* Where each line runs, the first one furthest under. The band is 840 by 386. */
const LINES: Record<Picks["leadBack"], readonly string[]> = {
  /* Long curves that weave through each other, then fan in. */
  T1: [
    "M-20 193H668",
    "M-20 336C110 336 130 50 300 50C470 50 590 70 668 193",
    "M170 -20C170 200 220 336 380 336C500 336 590 316 668 193",
    "M262 406C262 240 330 121 440 121C520 121 558 138 668 193",
    "M352 -20C352 140 380 265 470 265C530 265 558 248 668 193",
  ],
  /* Right angles, then in side by side. */
  T2: [
    track(56, [100, -20], [100, 153], [668, 153]),
    track(56, [-20, 193], [668, 193]),
    track(56, [-20, 273], [668, 273]),
    track(56, [210, 406], [210, 113], [668, 113]),
    track(56, [340, -20], [340, 233], [668, 233]),
  ],
  /* Two pairs that trade places on the slant, and one straight through. */
  T3: [
    track(40, [-20, 193], [668, 193]),
    track(40, [0, 406], [346, 60], [566, 60], [690, 184]),
    track(40, [62, 406], [364, 104, 24], [548, 104, 24], [650, 206]),
    track(40, [130, -20], [476, 326], [566, 326], [690, 202]),
    track(40, [192, -20], [494, 282, 24], [548, 282, 24], [650, 180]),
  ],
};
export function leadBand(look: Picks["leadBack"], colors: Picks["leadColors"]) {
  const [ground, ...lines] = COLORS[colors];
  const rings = [
    [112, ground],
    [98, lines[0]],
    [70, ground],
    [50, lines[1]],
    [22, ground],
  ] as const;
  return (
    `<rect width="840" height="386" fill="${ground}"/>` +
    /* A line that goes over another leaves a gap on each side of itself. */
    LINES[look]
      .map((d, i) => line(d, ground, 46) + line(d, lines[i], 28))
      .join("") +
    rings.map(([r, color]) => dot(TARGET.x, TARGET.y, r, color)).join("")
  );
}
