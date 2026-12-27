/* The lead card, still being chosen. In front, the conversation behind him, and what
   everyone in it agreed on (L1 to L5). On the back, five lines that come in on their own
   and leave together, down and to the right, four ways (S1 to S4) and in four sets of
   colors (C1 to C4). */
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
/** A speech bubble, `w` by `h`, and a tail 40 more. The tail is `tail` along and points
    right (1) or left (-1). */
const bubble = (w: number, h: number, tail: number, side: Side, on: string) => {
  const r = Math.min(44, h / 2);
  return `<path fill="${on}" d="M${r} 0H${w - r}A${r} ${r} 0 0 1 ${w} ${r}V${h - r}A${r} ${r} 0 0 1 ${w - r} ${h}H${tail + 26}Q${tail + 12 * side} ${h + 18} ${tail + 34 * side} ${h + 40}Q${tail - 12} ${h + 30} ${tail - 26} ${h}H${r}A${r} ${r} 0 0 1 0 ${h - r}V${r}A${r} ${r} 0 0 1 ${r} 0Z"/>`;
};

/* What they agreed on, around its own middle, 0 0, about 130 tall. */
const pole = (color: string) => line("M0 62V-62", color, 11);
const goals: Record<Picks["lead"], (tone: Tone) => string> = {
  /** A pennant. */
  L1: ({ off }) =>
    at(
      -38,
      0,
      1,
      pole(off) +
        `<path fill="${off}" stroke="${off}" stroke-width="10" stroke-linejoin="round" d="M16 -56L96 -20 16 16Z"/>`,
    ),
  /** A square flag with a notch in its end. */
  L2: ({ off }) =>
    at(
      -46,
      0,
      1,
      pole(off) +
        `<path fill="${off}" stroke="${off}" stroke-width="10" stroke-linejoin="round" d="M16 -56H100L80 -21 100 14H16Z"/>`,
    ),
  /** The flag at the finish. */
  L3: ({ on, off }) =>
    at(
      -50,
      0,
      1,
      pole(off) +
        plate(100, 78, 8, off, 10, -64) +
        [0, 1, 2]
          .flatMap((row) =>
            [0, 1, 2, 3].map((col) =>
              (row + col) % 2
                ? plate(21, 21, 2, on, 18 + col * 21, -56.5 + row * 21)
                : "",
            ),
          )
          .join(""),
    ),
  /** A list with every box checked. */
  L4: ({ on, off }) =>
    [-52, 0, 52]
      .map(
        (y, i) =>
          plate(40, 40, 10, off, -84, y - 20) +
          line(`M-74 ${y + 1}L-67 ${y + 8} -54 ${y - 8}`, on, 8) +
          line(`M-22 ${y}H${[78, 48, 66][i]}`, off, 13),
      )
      .join(""),
  /** A rocket on its way. */
  L5: ({ on, off }) =>
    `<g transform="translate(-3 3) rotate(45)"><g fill="${off}" stroke="${off}" stroke-width="6" stroke-linejoin="round">` +
    `<path d="M0 -84C28 -62 36 -26 27 26H-27C-36 -26 -28 -62 0 -84Z"/>` +
    `<path d="M-40 -8C-56 4 -60 22 -58 46L-36 30ZM40 -8C56 4 60 22 58 46L36 30Z"/>` +
    `<path d="M-14 44H14C14 60 6 72 0 82C-6 72 -14 60 -14 44Z"/></g>` +
    dot(0, -28, 13, on) +
    "</g>",
};
const says = {
  words: ({ on, off }: Tone) =>
    bubble(290, 150, 216, 1, on) + line("M50 52H240M50 98H168", off, 15),
  typing: ({ on, off }: Tone) =>
    bubble(230, 126, 70, -1, on) +
    [68, 115, 162].map((x) => dot(x, 63, 13, off)).join(""),
  question: ({ on, off }: Tone) =>
    bubble(166, 126, 56, -1, on) +
    line("M63 44C63 20 103 20 103 45C103 62 83 62 83 78", off, 13) +
    dot(83, 99, 8, off),
};
export function leadFront(look: Picks["lead"], where: Where, field: string) {
  const tone = { on: mix(field, INK, 0.14), off: field };
  const goal =
    bubble(272, 216, 76, -1, tone.on) + at(136, 108, 1, goals[look](tone));
  const { words, question, typing } = says;
  return where === "card"
    ? at(40, 440, 1, words(tone)) +
        at(60, 668, 1, question(tone)) +
        at(690, 440, 1, goal) +
        at(806, 724, 0.7, typing(tone))
    : at(50, 306, 0.6, words(tone)) +
        at(252, 300, 0.66, question(tone)) +
        at(384, 240, 0.66, goal);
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
