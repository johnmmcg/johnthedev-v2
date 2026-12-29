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
const icons = (color: string, size: number, spots: [Skill, number, number][]) =>
  `<g ${ROUND} stroke="${color}" color="${color}" stroke-width="1.700">${spots.map(([skill, x, y]) => symbol(skill, x, y, size)).join("")}</g>`;
/** x from and to, and y from and to. */
type Box = [x0: number, x1: number, y0: number, y1: number];
const touches = (x: number, y: number, r: number, [x0, x1, y0, y1]: Box) =>
  x + r > x0 && x - r < x1 && y + r > y0 && y - r < y1;

/* On the card they stand on both sides of the line over his head (art.ts), so it reads as a
   path through them: four by him, for what he does most, and the rest around the outside.
   Each is a pair, as far from the middle on the left as on the right, and none is cut off,
   under the line, or behind him. */
const PAIRS: [x: number, y: number, left: Skill, right: Skill][] = [
  [279, 651, "coding", "design"],
  [229, 806, "music", "ai"],
  [240, 72, "database", "oneToOne"],
  [82, 146, "react", "speaking"],
  [74, 300, "javascript", "analytics"],
  [110, 452, "door", "abTest"],
  [84, 1000, "headset", "team"],
];
const pairs = (color: string) =>
  icons(
    color,
    78,
    PAIRS.flatMap(([x, y, left, right]): [Skill, number, number][] => [
      [left, x, y],
      [right, 1000 - x, y],
    ]),
  );

/* In a link picture, one even grid, edge to edge like wrapping paper: every other row is
   half a step over, and a row is half a step under the last, so the gaps are the same both
   ways. A symbol that would touch a word is left out whole, and so is one he would hide. */
const GRID = {
  middle: 805,
  step: 156,
  top: 34,
  rows: 6,
  size: 54,
  air: 7,
  words: [
    [50, 115, 50, 78],
    [50, 444, 112, 202],
    [49, 106, 268, 290],
    [580, 632, 268, 290],
  ] as Box[],
  him: [
    [735, 885, 130, 360],
    [640, 975, 350, 500],
  ] as Box[],
};
function grid(color: string) {
  const { middle, step, top, rows, size, air, words, him } = GRID;
  const half = size / 2;
  const hidden = (x: number, y: number) =>
    him.some(
      ([x0, x1, y0, y1]) =>
        x - half > x0 && x + half < x1 && y - half > y0 && y + half < y1,
    );
  const spots: [number, number][] = [];
  for (let row = 0; row < rows; row++) {
    /* Half steps from the middle. */
    for (let k = -20 + (row % 2); k <= 20; k += 2) {
      const [x, y] = [middle + (k * step) / 2, top + (row * step) / 2];
      if (x < -half || x > 1000 + half || hidden(x, y)) continue;
      if (words.some((box) => touches(x, y, half + air, box))) continue;
      spots.push([x, y]);
    }
  }
  if (spots.length > ORDER.length)
    throw new Error(`link: ${spots.length} places for ${ORDER.length}`);
  return icons(
    color,
    size,
    spots.map(([x, y], i) => [ORDER[i], x, y]),
  );
}
export const pattern = (where: Where, color: string) =>
  where === "card" ? pairs(color) : grid(color);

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
