/* The lead card. In front, the conversation behind him, and three takes that add one thing
   to it. On the back, three roadmaps and three ways for many things to end up going one
   way. The other choices are still in front.ts and back.ts. */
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
  ROUND,
  type Tone,
  type Where,
} from "./art";

type Front = Exclude<Picks["lead"], "B" | "C">;
type Back = Exclude<Picks["leadBack"], "A" | "B" | "C">;

// ---------- the front ----------
type Side = 1 | -1;
/** A speech bubble, `w` by `h`, and a tail 40 more. The tail is `tail` along and points
    right (1) or left (-1). */
const bubble = (w: number, h: number, tail: number, side: Side) => {
  const r = Math.min(44, h / 2);
  return `M${r} 0H${w - r}A${r} ${r} 0 0 1 ${w} ${r}V${h - r}A${r} ${r} 0 0 1 ${w - r} ${h}H${tail + 26}Q${tail + 12 * side} ${h + 18} ${tail + 34 * side} ${h + 40}Q${tail - 12} ${h + 30} ${tail - 26} ${h}H${r}A${r} ${r} 0 0 1 0 ${h - r}V${r}A${r} ${r} 0 0 1 ${r} 0Z`;
};
/** A flag on a pole, its foot at 0 0, 130 tall. */
export const flag = (color: string) =>
  dot(0, 0, 15, color) +
  line("M0 0V-128", color, 11) +
  `<path fill="${color}" stroke="${color}" stroke-width="9" stroke-linejoin="round" d="M4 -124C30 -140 52 -108 84 -122V-66C52 -52 30 -84 4 -68Z"/>`;
const dotted = (d: string, color: string, k = 1) =>
  `<path d="${d}" ${ROUND} stroke="${color}" stroke-width="${n(13 * k)}" stroke-dasharray="0.1 ${n(30 * k)}"/>`;

/* Each bubble is drawn from its top left corner. One that is turned has its tail on the
   other side. */
const tailed = (
  [w, h, tail, side]: readonly [number, number, number, Side],
  on: string,
  turned?: boolean,
) =>
  `<path fill="${on}" d="${turned ? bubble(w, h, w - tail, -side as Side) : bubble(w, h, tail, side)}"/>`;
type Say = (tone: Tone, turned?: boolean) => string;
const says = {
  words: ({ on, off }, turned) =>
    tailed([290, 150, 216, 1], on, turned) +
    line("M50 52H240M50 98H168", off, 15),
  typing: ({ on, off }, turned) =>
    tailed([230, 126, 70, -1], on, turned) +
    [68, 115, 162].map((x) => dot(x, 63, 13, off)).join(""),
  yes: ({ on, off }, turned) =>
    tailed([198, 124, 142, 1], on, turned) +
    line("M66 64L90 88 134 38", off, 16),
  question: ({ on, off }, turned) =>
    tailed([166, 126, 56, -1], on, turned) +
    line("M63 44C63 20 103 20 103 45C103 62 83 62 83 78", off, 13) +
    dot(83, 99, 8, off),
  goal: ({ on, off }, turned) =>
    tailed([272, 216, 76, -1], on, turned) + at(98, 172, 1.02, flag(off)),
} satisfies Record<string, Say>;
type Said = readonly [
  what: keyof typeof says,
  x: number,
  y: number,
  scale: number,
  turned?: true,
];
const talk = (both: Tone, bubbles: readonly Said[]) =>
  bubbles
    .map(([what, x, y, k, turned]) => at(x, y, k, says[what](both, turned)))
    .join("");

/* A: a conversation, and nothing else. */
const conversation = (where: Where, both: Tone) =>
  talk(
    both,
    where === "card"
      ? [
          ["words", 40, 440, 1],
          ["typing", 668, 436, 1],
          ["yes", 762, 626, 1],
          ["question", 48, 668, 1],
        ]
      : [
          ["words", 50, 292, 0.6],
          ["question", 254, 292, 0.68],
          ["yes", 398, 292, 0.68],
        ],
  );
/* F1: a route from bubble to bubble, behind him, and up to the flag. */
function route(where: Where, both: Tone, mark: string) {
  return where === "card"
    ? dotted(
        "M112 578C104 610 104 640 128 672M236 748C290 740 320 760 372 780M732 762L764 744M868 602V640",
        mark,
      ) +
        talk(both, [
          ["words", 40, 424, 0.88],
          ["question", 54, 690, 1],
          ["yes", 784, 672, 0.88],
        ]) +
        at(868, 562, 1.08, flag(mark))
    : dotted(
        "M213 345H234M354 340C370 338 378 328 388 318M518 290C534 282 543 262 544 244",
        mark,
        0.62,
      ) +
        talk(both, [
          ["words", 50, 306, 0.5],
          ["question", 250, 306, 0.58],
          ["yes", 398, 264, 0.58],
        ]) +
        at(544, 218, 0.72, flag(mark));
}
/* F2: one bubble holds the flag, what everyone agreed on. */
const agreed = (where: Where, both: Tone) =>
  talk(
    both,
    where === "card"
      ? [
          ["words", 40, 440, 1],
          ["question", 60, 668, 1],
          ["goal", 690, 440, 1],
          ["typing", 806, 724, 0.7],
        ]
      : [
          ["words", 50, 306, 0.6],
          ["question", 252, 300, 0.66],
          ["goal", 384, 240, 0.66],
        ],
  );
/* F3: the bubbles hang like clouds over the hill the flag is on. */
function hills(where: Where, both: Tone, mark: string, field: string) {
  const [far, near] = [mix(field, INK, 0.055), mix(field, INK, 0.095)];
  return where === "card"
    ? `<path fill="${far}" d="M-10 1130V850C60 780 150 760 260 800C420 860 560 900 660 840C760 780 800 660 880 660C940 660 980 730 1010 760V1130z"/>` +
        `<path fill="${near}" d="M500 1130C700 1080 780 880 880 870C940 866 980 900 1010 920V1130z"/>` +
        talk(both, [
          ["words", 36, 424, 0.92, true],
          ["question", 208, 606, 0.84, true],
          ["typing", 676, 424, 0.8],
        ]) +
        at(884, 660, 1.05, flag(mark))
    : `<path fill="${far}" d="M-10 440V404C100 386 240 404 340 374C420 344 440 270 500 270C560 270 600 350 700 380C800 400 900 380 1010 360V440z"/>` +
        talk(both, [
          ["words", 50, 284, 0.5],
          ["question", 230, 284, 0.56],
        ]) +
        at(500, 270, 0.7, flag(mark));
}
export function leadFront(look: Front, where: Where, field: string) {
  const both = { on: mix(field, INK, 0.14), off: field };
  const mark = mix(field, INK, 0.3);
  return { A: conversation, F1: route, F2: agreed, F3: hills }[look](
    where,
    both,
    mark,
    field,
  );
}

// ---------- the back ----------
const BLUE = "#a9c6ee";
const NAVY = "#30527d";
const YELLOW = "#f4cf5b";
const PINK = "#f4a6a0";
const RED = "#c82f41";
const pill = (x0: number, x1: number, y: number, h: number, fill: string) =>
  plate(x1 - x0, h, h / 2, fill, x0, y);
const inked = (inner: string, width = 5) =>
  `<g stroke="${INK}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" fill="none">${inner}</g>`;

const diamond = (x: number, y: number, r: number, fill: string) =>
  `<path fill="${fill}" stroke="${fill}" stroke-width="10" stroke-linejoin="round" d="M${x} ${y - r}L${x + r} ${y} ${x} ${y + r} ${x - r} ${y}Z"/>`;

/* A1: today's plan, tidied. Each step starts on a month, just before the last one ends. */
const steps = (tone: (p: number) => string) => {
  const months = [1, 3, 5, 7]
    .map((i) => plate(105, 386, 0, tone(0.14), i * 105))
    .join("");
  const [a, b, c, d] = [38, 120, 202, 284];
  return (
    months +
    pill(-60, 147, a, 64, BLUE) +
    diamond(196, a + 32, 19, RED) +
    pill(105, 357, b, 64, YELLOW) +
    pill(315, 567, c, 64, PINK) +
    diamond(616, c + 32, 19, RED) +
    pill(525, 589, d, 64, PAPER) +
    pill(599, 705, d, 64, PAPER) +
    pill(715, 900, d, 64, PAPER)
  );
};
/* A2: the plan as a road, there and back and there again, to a flag. */
const road = () => {
  const [a, b, c] = [75, 193, 311];
  const [x0, x1] = [126, 560];
  const mid = (x0 + x1) / 2;
  const part = (d: string, color: string) =>
    `<path stroke="${color}" stroke-width="50" stroke-linecap="butt" d="${d}"/>`;
  return inked(
    `<path stroke-width="60" d="M-40 ${a}H${x1}A59 59 0 0 1 ${x1} ${b}H${x0}A59 59 0 0 0 ${x0} ${c}H734"/>` +
      `<path stroke="${PAPER}" stroke-width="50" d="M${mid} ${c}H734"/>` +
      part(`M-40 ${a}H${mid}`, BLUE) +
      part(`M${mid} ${a}H${x1}A59 59 0 0 1 ${x1} ${b}H${mid}`, YELLOW) +
      part(`M${mid} ${b}H${x0}A59 59 0 0 0 ${x0} ${c}H${mid}`, PINK) +
      [a, b, c]
        .map((y) => `<circle cx="${mid}" cy="${y}" r="15" fill="${PAPER}"/>`)
        .join("") +
      `<path stroke-width="8" d="M722 ${c}V${c - 206}"/><path fill="${RED}" d="M722 ${c - 202}C748 ${c - 220} 772 ${c - 186} 806 ${c - 202}V${c - 138}C772 ${c - 122} 748 ${c - 156} 722 ${c - 138}Z"/><circle cx="722" cy="${c}" r="9" fill="${INK}"/>`,
  );
};
/* A3: the plan full size, four rows edge to edge. */
const quilt = (tone: (p: number) => string) => {
  const u = 96.5;
  const [quiet, deep] = [tone(0.17), tone(0.24)];
  const row = (y: number, parts: [from: number, to: number, fill: string][]) =>
    parts.map(([a, b, fill]) => pill(a * u, b * u, y * u, u, fill)).join("");
  return (
    row(0, [
      [-1, 2.5, BLUE],
      [2.5, 3.5, RED],
      [3.5, 6, quiet],
      [6, 11, deep],
    ]) +
    row(1, [
      [-1, 1.2, deep],
      [1.2, 4.2, YELLOW],
      [4.2, 7.2, deep],
      [7.2, 11, quiet],
    ]) +
    row(2, [
      [-2, 0.8, quiet],
      [0.8, 3, deep],
      [3, 5.6, PINK],
      [5.6, 6.6, RED],
      [6.6, 11, deep],
    ]) +
    row(3, [
      [-1, 1.8, deep],
      [1.8, 4.2, quiet],
      [4.2, 5.2, PAPER],
      [5.2, 6.7, PAPER],
      [6.7, 11, PAPER],
    ])
  );
};

const FIVE = [BLUE, YELLOW, PAPER, PINK, NAVY];
/* B1: five stripes that come in one at a time and sweep up together. */
const stripes = () => {
  const [w, step] = [34, 42];
  const [cx, cy] = [538, -4];
  const r = (i: number) => 64 + i * step;
  const y = (i: number) => cy + r(i);
  /* Up from the bottom edge at x, and around to the right. */
  const rise = (i: number, x: number, turn: number) =>
    `M${x} 406V${y(i) + turn}A${turn} ${turn} 0 0 1 ${x + turn} ${y(i)}`;
  const from = [
    `M-20 ${y(0)}`,
    rise(1, 48, 240),
    rise(2, 156, 200),
    rise(3, 264, 160),
    rise(4, 372, 120),
  ];
  return from
    .map(
      (d, i) =>
        `<path fill="none" stroke="${FIVE[i]}" stroke-width="${w}" d="${d}H${cx}A${r(i)} ${r(i)} 0 0 0 ${cx + r(i)} ${cy}V-30"/>`,
    )
    .join("");
};
/* B2: three loose strands, pulled into a braid. */
const braid = (tone: (p: number) => string) => {
  const colors = [YELLOW, PAPER, NAVY];
  const w = 48;
  /* At x: how far the strands swing, and how far along the braid it is, in quarter turns
     (which is also what the first strand is up to). */
  const swing = (x: number) => 56 + 90 * Math.max(0, 1 - (x + 40) / 760) ** 1.6;
  const along = (x: number) => 4 * ((x + 60) / 460 + ((x + 60) / 1400) ** 2);
  const xAt = (quarter: number) => {
    let [a, b] = [-400, 1400];
    while (b - a > 0.05) {
      const m = (a + b) / 2;
      if (along(m) < quarter) a = m;
      else b = m;
    }
    return a;
  };
  /* A strand goes over in one quarter turn and under in the next. */
  const layers: [string, string] = ["", ""];
  colors.forEach((color, i) => {
    const lag = (i * 4) / 3;
    const y = (x: number) =>
      193 + swing(x) * Math.sin(((along(x) + lag) * Math.PI) / 2);
    for (let q = -2; q < 14; q++) {
      const [from, to] = [xAt(q - lag), xAt(q + 1 - lag)];
      if (to < -40 || from > 880) continue;
      const slope = (x: number) => y(x + 0.5) - y(x - 0.5);
      /* Two curves a quarter turn, each leaving and landing on the strand's own slope. */
      const half = (a: number, b: number) => {
        const third = (b - a) / 3;
        return `C${[a + third, y(a) + slope(a) * third, b - third, y(b) - slope(b) * third, b, y(b)].map(n).join(" ")}`;
      };
      const path = (a: number, b: number) =>
        `M${n(a)} ${n(y(a))}${half(a, (a + b) / 2)}${half((a + b) / 2, b)}`;
      const over = Math.abs(q % 2) === 0 ? 1 : 0;
      layers[over] +=
        `<path stroke="${tone(0.1)}" stroke-width="${w + 16}" d="${path(from, to)}"/>` +
        `<path stroke="${color}" stroke-width="${w}" d="${path(from - 1, to + 1)}"/>`;
    }
  });
  return `<g fill="none">${layers.join("")}</g>`;
};
/* B3: five rows of darts. Each row starts out pointing its own way and turns, a little at
   a time, until all five point the same way. */
const darts = () => {
  const start = [-140, 95, -60, 150, -100];
  return start
    .map((from, r) =>
      Array.from({ length: 11 }, (_, c) => {
        const turn = from * Math.max(0, 1 - c / 7);
        return `<path transform="translate(${n(45 + c * 75)} ${39 + r * 77}) rotate(${n(turn)})" d="M26 0L-22 -22 -11 0 -22 22Z"/>`;
      }).join(""),
    )
    .map(
      (row, r) =>
        `<g fill="${FIVE[r]}" stroke="${FIVE[r]}" stroke-width="6" stroke-linejoin="round">${row}</g>`,
    )
    .join("");
};

export function leadBand(look: Back, field: string) {
  const tone = (part: number) => mix(field, INK, part);
  return { A1: steps, A2: road, A3: quilt, B1: stripes, B2: braid, B3: darts }[
    look
  ](tone);
}
