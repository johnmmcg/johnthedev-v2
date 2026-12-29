/* The résumé card: what he has picked up, behind him and on its back. */
import { INK, n, PAPER, ROUND, type Where } from "./art";
import type { Tile } from "./foil";
import { symbol, type Skill } from "./symbols";

// ---------- behind him ----------
/* In reading order, no two the same. */
const ORDER: Skill[] = [
  "coding",
  "music",
  "design",
  "database",
  "oneToOne",
  "react",
  "speaking",
  "door",
  "abTest",
  "ruby",
  "accessibility",
  "claude",
  "headset",
  "javascript",
  "analytics",
  "writing",
  "systems",
  "ai",
  "onCall",
  "rails",
  "team",
  "school",
  "collaborating",
  "css",
  "insurance",
  "branch",
  "typescript",
  "video",
  "components",
  "funnel",
  "planning",
  "html",
  "speed",
  "email",
];
/* One even grid, edge to edge like wrapping paper: every other row is half a step over, and
   a row is half a step under the last, so the gaps are the same both ways. `letters` is
   where the words are and `him` is what John covers, each x from and to and y from and
   to. A symbol that would touch a word is left out whole, and so is one he would hide. */
const GRID: Record<
  Where,
  {
    middle: number;
    step: number;
    top: number;
    rows: number;
    size: number;
    air: number;
    letters: number[][];
    him: number[][];
  }
> = {
  card: {
    middle: 500,
    step: 222,
    top: 0,
    rows: 10,
    size: 78,
    air: 8,
    letters: [
      [451, 549, 96, 138],
      [196, 804, 176, 316],
      [50, 173, 610, 656],
      [827, 950, 610, 656],
    ],
    him: [
      [350, 650, 560, 960],
      [190, 810, 960, 1300],
    ],
  },
  link: {
    middle: 805,
    step: 156,
    top: 34,
    rows: 6,
    size: 54,
    air: 7,
    letters: [
      [50, 115, 50, 78],
      [50, 444, 112, 202],
      [49, 106, 268, 290],
      [580, 632, 268, 290],
    ],
    him: [
      [735, 885, 130, 360],
      [640, 975, 350, 500],
    ],
  },
};
export function pattern(where: Where, color: string) {
  const { middle, step, top, rows, size, air, letters, him } = GRID[where];
  const r = size / 2 + air;
  const clear = (x: number, y: number) =>
    letters.every(
      ([x0, x1, y0, y1]) =>
        x + r < x0 || x - r > x1 || y + r < y0 || y - r > y1,
    ) &&
    !him.some(
      ([x0, x1, y0, y1]) =>
        x - size / 2 > x0 &&
        x + size / 2 < x1 &&
        y - size / 2 > y0 &&
        y + size / 2 < y1,
    );
  const spots: [number, number][] = [];
  for (let row = 0; row < rows; row++) {
    /* Half steps from the middle. */
    for (let k = -20 + (row % 2); k <= 20; k += 2) {
      const [x, y] = [middle + (k * step) / 2, top + (row * step) / 2];
      if (x > -size / 2 && x < 1000 + size / 2 && clear(x, y))
        spots.push([x, y]);
    }
  }
  if (spots.length > ORDER.length)
    throw new Error(`${where}: ${spots.length} places for ${ORDER.length}`);
  return `<g ${ROUND} stroke="${color}" color="${color}" stroke-width="1.700">${spots.map(([x, y], i) => symbol(ORDER[i], x, y, size)).join("")}</g>`;
}

// ---------- the back ----------
/* A quilt, one on each square, no two the same. */
const SQUARES: Skill[][] = [
  ["coding", "ai", "ruby", "design", "analytics", "door"],
  ["music", "javascript", "systems", "oneToOne", "claude"],
  ["collaborating", "headset", "rails", "abTest", "speaking", "css"],
];
/* The bot keeps its own color. */
const BOT = "#d98a68";
const PALE = "#f1e7d0";
/* Each square's color, and the four its foil runs through: a light, a full, and a
   neighbor on either side, so it shines and is still the same color. */
const CLOTH: [string, string[]][] = [
  ["#a9c6ee", ["#dcebff", "#74aaff", "#a5e0f8", "#a4bcff"]],
  ["#f4cf5b", ["#fff3b4", "#ffbd1f", "#ffe768", "#ffae52"]],
  ["#62b88f", ["#b4f2d1", "#22a873", "#6ce0b4", "#7fd487"]],
  [PALE, ["#fffbf0", "#e6d09a", "#ffe6cf", "#e4efc4"]],
  ["#f4a6a0", ["#ffdcd6", "#ff7f7d", "#ffb8a4", "#ff9cb0"]],
  ["#cc8f58", ["#f6cd9f", "#bd7230", "#eaa959", "#dc8560"]],
  [PAPER, ["#ffffff", "#e4def5", "#ffffff", "#d9edf0"]],
];
const cloth = (row: number, k: number) => CLOTH[(k + row * 3) % CLOTH.length];
const [w, h] = [140, 386 / 3];
/** The middle row is half a square over, with a plain half at each end. */
const half = (row: number) => (row % 2) / 2;

/** The quilt, or its foil: the squares, around what is on them. */
function quilt(foil: boolean) {
  let tiles = "";
  let marks = "";
  let seams = `M-9 ${n(h)}H849M-9 ${n(2 * h)}H849`;
  SQUARES.forEach((row, i) => {
    const over = half(i);
    for (let k = 0; k < 7; k++) {
      const x = (k - over) * w;
      tiles += `<path fill="${foil ? "#fff" : cloth(i, k)[0]}" d="M${n(x)} ${n(i * h)}h${w}v${n(h)}h${-w}z"/>`;
      /* Between the squares only, so no line runs along the card's edge. */
      if (x > 0 && x < 840) seams += `M${n(x)} ${n(i * h)}v${n(h)}`;
    }
    row.forEach((skill, k) => {
      marks += symbol(
        skill,
        (k + 0.5 + over) * w,
        (i + 0.5) * h,
        82,
        skill === "claude" ? (foil ? "#000" : BOT) : undefined,
      );
    });
  });
  const ink = foil ? "#000" : INK;
  return `${tiles}<g ${ROUND} stroke="${ink}" color="${ink}"><path stroke-width="5" d="${seams}"/><g stroke-width="1.460">${marks}</g></g>`;
}
export const resumeBack = () => quilt(false);
export const resumeFoil = () => quilt(true);
/** The foil's own squares, each with its colors and how far along them it starts, so no
    two next to each other catch the light at once. */
export const resumeTiles = (): Tile[] =>
  SQUARES.flatMap((_, i) =>
    Array.from({ length: i % 2 ? 7 : 6 }, (_, k) => ({
      at: [(k - half(i)) * w, i * h, w, h],
      colors: cloth(i, k)[1],
      start: ((k * 3 + i * 5) % 7) / 7,
    })),
  );
