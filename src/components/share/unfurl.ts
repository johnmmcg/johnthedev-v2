/* unfurl's own pieces on the puzzle maker's card: the board on his phone, the back of the
   game's cards behind him, and its name and tagline on the back of this one. The shapes,
   colors, arrow, and rings are the game's. */
import wordmark from "../../assets/drawings/title/unfurl-wordmark.svg?raw";
import { readBoard, readMoves, tap } from "../sections/hood/math/board";
import { outlines } from "../sections/hood/math/shapes";
import { at, n, rim, type Where } from "./art";

/** The box its name is drawn in (assets/drawings/title/unfurl-wordmark.svg). */
export const WORDMARK = { w: 247.3, h: 78 };
/** The game's name, `w` wide with its top left corner at x and y. */
export const nameMark = (x: number, y: number, w: number, color = "#1f1a17") =>
  at(
    x,
    y,
    w / WORDMARK.w,
    `<g transform="translate(0 75)">${wordmark
      .replace(/^[^>]*>|<\/svg>\s*$/g, "")
      .replace(/fill="[^"]*"/g, `fill="${color}"`)}</g>`,
  );

/* The circle, the diamond, and the octagon, each with its color and its arrow's. */
const COLORS = [
  ["#c82f41", "#ffffff"],
  ["#30527d", "#ffffff"],
  ["#e8bd1c", "#231b14"],
];
const RING = "#231b14";
const ARROW = "M0 5V-5M-4 -1.200L0 -5 4 -1.200";

/** One node, in a box 100 across. */
const node = (shape: number, turns: number, fill: string, on: string) =>
  `<path fill="${fill}" d="${outlines[shape]}"/><path transform="translate(50 50) rotate(${turns * 90}) scale(3.140)" fill="none" stroke="${on}" stroke-width="1.750" stroke-linecap="round" stroke-linejoin="round" d="${ARROW}"/>`;
/* The game's ring around a node a chain has reached. The tapped one's is thicker. */
const ring = (shape: number, tapped: boolean) =>
  `<path transform="translate(50 50) scale(${tapped ? 1.2 : 1.17}) translate(-50 -50)" fill="none" stroke="${RING}" stroke-width="${tapped ? 9 : 5}" stroke-linejoin="round" d="${outlines[shape]}"/>`;

/* What is on the phone, a character a node (hood/math/board.ts): a board made up for the
   card, one tap in. D1 turns right, and its color runs along the bottom, up, and out at the
   top right. */
const START = "410425za02bycc4b";
const TAPS = "rD1";
/** The board on the phone, `size` across. */
export function board(x: number, y: number, size: number) {
  const nodes = readBoard(START);
  let reached: number[] = [];
  for (const move of readMoves(TAPS)) reached = [...tap(nodes, move)];
  const cell = size / (4 + 3 * 0.28);
  return nodes
    .map(({ shape, turns }, i) =>
      at(
        x + (i % 4) * cell * 1.28,
        y + Math.floor(i / 4) * cell * 1.28,
        cell / 100,
        (reached.includes(i) ? ring(shape, i === reached[0]) : "") +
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
const seal = (color: string) => {
  const discs = SEAL.map(
    ([x, y], i) =>
      `<g transform="translate(${x} ${y}) rotate(${i * 90})"><circle r="10" fill="#fff"/><path d="M-5 0H5M1.200 -4L5 0 1.200 4" fill="none" stroke="#000" stroke-width="2.800" stroke-linecap="round" stroke-linejoin="round"/></g>`,
  ).join("");
  return `<mask id="unfurl-seal" maskUnits="userSpaceOnUse" x="0" y="0" width="48" height="48">${discs}</mask><path fill="${color}" mask="url(#unfurl-seal)" d="M0 0H48V48H0z"/>`;
};

// ---------- the back of the game's cards ----------
/* unfurl's looks, sounds, and melodies are cards, and this is their back: rows of its
   three shapes on a plain fill, a dark edge, and its seal on a disc with a ring. The
   game's card is as tall for its width as this one is, so on the front of the puzzle
   maker's card it is the same drawing, ten times the game's own units, in shades of the
   card's color. */
const octagon = (x: number, y: number, r: number) =>
  `M${Array.from({ length: 8 }, (_, k) => {
    const a = ((22.5 + k * 45) * Math.PI) / 180;
    return `${n(x + r * Math.cos(a))} ${n(y + r * Math.sin(a))}`;
  }).join("L")}Z`;
/** One of its small shapes: which, and its middle. */
const small = (which: number, x: number, y: number, k: number) => {
  const r = 2.6 * k * (which === 1 ? 1.15 : 1.05);
  return which === 0
    ? `M${n(x - 2.6 * k)} ${n(y)}a${n(2.6 * k)} ${n(2.6 * k)} 0 1 0 ${n(5.2 * k)} 0a${n(2.6 * k)} ${n(2.6 * k)} 0 1 0 ${n(-5.2 * k)} 0z`
    : which === 1
      ? `M${n(x)} ${n(y - r)}L${n(x + r)} ${n(y)} ${n(x)} ${n(y + r)} ${n(x - r)} ${n(y)}Z`
      : octagon(x, y, r);
};
/** Its rows, in a box w by h, `k` times the game's size. */
function backRows(
  w: number,
  h: number,
  k: number,
  fill: string,
  x0: number,
  y0: number,
  clear: (x: number, y: number) => boolean,
) {
  let d = "";
  for (let row = 0; row * 9 * k < h + 9 * k; row++) {
    const y = y0 + (5 + row * 9) * k;
    for (let i = -2; i * 10 * k < w + 20 * k; i++) {
      const x = x0 + (7 + (row % 2) * 5 + i * 10) * k;
      const which = (((i + (row % 2 ? 2 : 0)) % 3) + 3) % 3;
      if (x < x0 || x > x0 + w || y > h + 4 * k || !clear(x, y)) continue;
      d += small(which, x, y, k);
    }
  }
  return `<path fill="${fill}" d="${d}"/>`;
}
// ---------- the game's name and tagline ----------
/* "tap", "turn", and "solve" in the game's type, IBM Plex Mono SemiBold (OFL), as
   outlines 100 to the em. A shape in each color stands for each period. */
const WORDS = [
  "M33.5 0Q26.1 0 22.6 -3.9Q19.1 -7.8 19.1 -14L19.1 -41.5L4.1 -41.5L4.1 -51.6L14.3 -51.6Q17.4 -51.6 18.7 -52.9Q20 -54.1 20 -57.3L20 -69.8L31.9 -69.8L31.9 -51.6L52.9 -51.6L52.9 -41.5L31.9 -41.5L31.9 -10.1L52.9 -10.1L52.9 0ZM117 0Q112.3 0 109.8 -2.4Q107.2 -4.7 106.7 -8.9L106.2 -8.9Q104.8 -4.1 100.7 -1.4Q96.6 1.2 90.6 1.2Q82.8 1.2 78.2 -2.9Q73.6 -7 73.6 -14.3Q73.6 -29.9 96.5 -29.9L105.6 -29.9L105.6 -33.3Q105.6 -38.2 103.2 -40.7Q100.8 -43.2 95.4 -43.2Q90.5 -43.2 87.5 -41.3Q84.5 -39.4 82.4 -36.4L75.1 -42.6Q77.5 -46.9 82.8 -49.9Q88.2 -52.8 96.7 -52.8Q106.9 -52.8 112.7 -48Q118.4 -43.3 118.4 -33.9L118.4 -9.6L124.5 -9.6L124.5 0ZM94.9 -7.6Q99.5 -7.6 102.5 -9.8Q105.6 -11.9 105.6 -15.6L105.6 -22.5L96.8 -22.5Q86.3 -22.5 86.3 -15.9L86.3 -13.9Q86.3 -10.8 88.6 -9.2Q90.9 -7.6 94.9 -7.6ZM142.9 -51.6L155.7 -51.6L155.7 -42.5L156.4 -42.5Q158.5 -47.2 162.2 -50Q165.8 -52.8 171.8 -52.8Q176.2 -52.8 179.8 -51.1Q183.5 -49.5 186.1 -46.1Q188.7 -42.8 190.1 -37.7Q191.5 -32.6 191.5 -25.8Q191.5 -19 190.1 -13.9Q188.7 -8.8 186.1 -5.5Q183.5 -2.1 179.8 -0.5Q176.2 1.2 171.8 1.2Q165.8 1.2 162.2 -1.6Q158.5 -4.4 156.4 -9.1L155.7 -9.1L155.7 20L142.9 20ZM166.4 -9Q172 -9 175.1 -12.4Q178.1 -15.8 178.1 -21.7L178.1 -29.9Q178.1 -35.8 175.1 -39.2Q172 -42.6 166.4 -42.6Q162 -42.6 158.8 -40.5Q155.7 -38.3 155.7 -33.9L155.7 -17.7Q155.7 -13.3 158.8 -11.2Q162 -9 166.4 -9Z",
  "M33.5 0Q26.1 0 22.6 -3.9Q19.1 -7.8 19.1 -14L19.1 -41.5L4.1 -41.5L4.1 -51.6L14.3 -51.6Q17.4 -51.6 18.7 -52.9Q20 -54.1 20 -57.3L20 -69.8L31.9 -69.8L31.9 -51.6L52.9 -51.6L52.9 -41.5L31.9 -41.5L31.9 -10.1L52.9 -10.1L52.9 0ZM107.7 -9.1L107.2 -9.1Q105.5 -4.9 102 -1.9Q98.4 1.2 92.1 1.2Q84.5 1.2 79.8 -3.9Q75 -8.9 75 -18.3L75 -51.6L87.8 -51.6L87.8 -20.1Q87.8 -8.9 97.5 -8.9Q99.4 -8.9 101.3 -9.4Q103.1 -9.9 104.5 -10.9Q106 -12 106.8 -13.5Q107.7 -15 107.7 -17.1L107.7 -51.6L120.5 -51.6L120.5 0L107.7 0ZM143.5 -10.1L156.3 -10.1L156.3 -41.5L143.5 -41.5L143.5 -51.6L169.1 -51.6L169.1 -37.5L169.9 -37.5Q170.6 -40.2 171.8 -42.8Q173.1 -45.3 175.1 -47.3Q177 -49.2 179.8 -50.4Q182.6 -51.6 186.5 -51.6L192.1 -51.6L192.1 -39.6L181.5 -39.6Q175.7 -39.6 172.4 -36.2Q169.1 -32.8 169.1 -27.5L169.1 -10.1L182.9 -10.1L182.9 0L143.5 0ZM211.5 0L211.5 -51.6L224.3 -51.6L224.3 -42.5L224.8 -42.5Q226.5 -46.7 230.1 -49.8Q233.6 -52.8 239.9 -52.8Q247.5 -52.8 252.3 -47.8Q257 -42.7 257 -33.3L257 0L244.2 0L244.2 -31.5Q244.2 -42.7 234.5 -42.7Q232.5 -42.7 230.7 -42.2Q228.9 -41.7 227.4 -40.6Q226 -39.6 225.2 -38.1Q224.3 -36.6 224.3 -34.5L224.3 0Z",
  "M29.8 1.2Q21.3 1.2 15.1 -1.4Q8.9 -4.1 5.4 -8.6L12.9 -15.4Q16.1 -11.9 20.3 -10Q24.4 -8.1 29.9 -8.1Q34.7 -8.1 37.6 -9.7Q40.5 -11.3 40.5 -14.6Q40.5 -17.4 38.5 -18.4Q36.6 -19.4 33.4 -19.9L25.1 -21.2Q21.9 -21.7 18.9 -22.6Q15.8 -23.6 13.4 -25.3Q11.1 -27 9.7 -29.6Q8.3 -32.3 8.3 -36.1Q8.3 -44.2 14.3 -48.5Q20.4 -52.8 31 -52.8Q38.5 -52.8 43.8 -50.7Q49 -48.6 52.4 -44.8L45.7 -37.4Q43.5 -39.8 39.9 -41.6Q36.2 -43.5 30.6 -43.5Q20.8 -43.5 20.8 -37.4Q20.8 -34.6 22.8 -33.5Q24.8 -32.5 28 -32L36.2 -30.7Q39.5 -30.2 42.5 -29.3Q45.6 -28.3 48 -26.6Q50.3 -24.9 51.7 -22.3Q53.1 -19.7 53.1 -15.9Q53.1 -7.9 47 -3.4Q40.8 1.2 29.8 1.2ZM98 1.2Q92.1 1.2 87.5 -0.7Q82.8 -2.6 79.5 -6.1Q76.3 -9.6 74.5 -14.6Q72.8 -19.6 72.8 -25.8Q72.8 -32 74.5 -37Q76.3 -42 79.5 -45.5Q82.8 -49 87.5 -50.9Q92.1 -52.8 98 -52.8Q103.8 -52.8 108.5 -50.9Q113.2 -49 116.5 -45.5Q119.7 -42 121.5 -37Q123.2 -32 123.2 -25.8Q123.2 -19.6 121.5 -14.6Q119.7 -9.6 116.5 -6.1Q113.2 -2.6 108.5 -0.7Q103.8 1.2 98 1.2ZM98 -8.6Q103.5 -8.6 106.7 -11.9Q109.9 -15.3 109.9 -21.8L109.9 -29.8Q109.9 -36.3 106.7 -39.6Q103.5 -43 98 -43Q92.5 -43 89.3 -39.6Q86.1 -36.3 86.1 -29.8L86.1 -21.8Q86.1 -15.3 89.3 -11.9Q92.5 -8.6 98 -8.6ZM143.2 -10.1L159.6 -10.1L159.6 -63.9L143.2 -63.9L143.2 -74L172.4 -74L172.4 -10.1L188.9 -10.1L188.9 0L143.2 0ZM226.3 0L207.8 -51.6L221.2 -51.6L228.1 -29.7L233.9 -10.7L234.6 -10.7L240.4 -29.7L247.3 -51.6L260.2 -51.6L241.7 0ZM303.2 1.2Q297 1.2 292.2 -0.7Q287.4 -2.6 284.1 -6.1Q280.9 -9.6 279.2 -14.6Q277.5 -19.5 277.5 -25.7Q277.5 -32 279.3 -37Q281 -42 284.2 -45.5Q287.4 -49 291.9 -50.9Q296.5 -52.8 302.2 -52.8Q307.8 -52.8 312.3 -51Q316.8 -49.1 319.9 -45.7Q323.1 -42.3 324.8 -37.5Q326.5 -32.7 326.5 -26.9L326.5 -22.7L290.3 -22.7L290.3 -21.4Q290.3 -15.8 293.8 -12.3Q297.3 -8.9 303.6 -8.9Q308.4 -8.9 311.9 -10.8Q315.3 -12.8 317.6 -16L324.9 -8.7Q322.1 -4.6 316.8 -1.7Q311.4 1.2 303.2 1.2ZM302.3 -43.4Q296.9 -43.4 293.6 -40Q290.3 -36.6 290.3 -31L290.3 -30.3L313.7 -30.3L313.7 -31.2Q313.7 -36.8 310.6 -40.1Q307.6 -43.4 302.3 -43.4Z",
];
/* The words, and then each shape. By day the yellow is darker here, as the game draws it, to show at this size. */
const LOOKS = {
  day: ["#1f1a17", "#c82f41", "#30527d", "#c9a000"],
  /* The game's dark mode. */
  night: ["#f6efe2", "#e43b5e", "#7ba5dc", "#ecd263"],
  foil: ["#fff", "#fff", "#fff", "#fff"],
};
type Look = keyof typeof LOOKS;
const LETTERS = [3, 4, 5];
/** How wide a word and its shape are, in ems. */
const wordWide = (i: number) => LETTERS[i] * 0.68 + 0.48;
/** One word of the tagline and its shape, its baseline starting at x and y. */
const tagWord = (i: number, x: number, y: number, size: number, look: Look) =>
  at(
    x,
    y,
    size / 100,
    `<path fill="${LOOKS[look][0]}" d="${WORDS[i]}"/><path transform="translate(${n(LETTERS[i] * 68 + 8)} -40) scale(.4)" fill="${LOOKS[look][i + 1]}" d="${outlines[i]}"/>`,
  );
/** How wide the whole tagline is, in ems, with `gap` between its words. */
export const tagWide = (gap: number) =>
  2 * gap + wordWide(0) + wordWide(1) + wordWide(2);
/** The tagline on one line, its baseline starting at x and y. */
export function tagline(
  x: number,
  y: number,
  size: number,
  gap: number,
  look: Look = "day",
) {
  let row = "";
  for (const i of [0, 1, 2]) {
    row += tagWord(i, x, y, size, look);
    x += (wordWide(i) + gap) * size;
  }
  return row;
}
/** The tagline as a column, 100 to the em: the shapes in a line of their own down the left,
    then the words. And the box it fills, from the shapes' left edge to the last letter. */
const [LINE, INDENT, SHAPE] = [140, 74, 54];
export const tagColumn = (look: Look = "day") =>
  [0, 1, 2]
    .map(
      (i) =>
        `<path transform="translate(0 ${i * LINE - 26 - SHAPE / 2}) scale(${SHAPE / 100})" fill="${LOOKS[look][i + 1]}" d="${outlines[i]}"/><path transform="translate(${INDENT} ${i * LINE})" fill="${LOOKS[look][0]}" d="${WORDS[i]}"/>`,
    )
    .join("");
export const tagColumnBox = `0 -70 ${INDENT + 327} ${2 * LINE + 72}`;
// ---------- the back of the card ----------
/* The seal and the name in one row, and the tagline under them, on paper, in the same edge
   the front has. */
const [mark, wide, apart] = [128, 374, 30];
const left = 420 - (mark + apart + wide) / 2;
const [size, gap] = [58, 0.7];
const name = (foil: boolean) =>
  at(left, 84, mark / 48, seal(foil ? "#fff" : "#1f1a17")) +
  nameMark(left + mark + apart, 89, wide, foil ? "#fff" : undefined) +
  tagline(
    420 - (tagWide(gap) * size) / 2,
    302,
    size,
    gap,
    foil ? "foil" : "day",
  );
const EDGE = 25;
const frame = (color: string) =>
  `<path fill="${color}" fill-rule="evenodd" d="M0 0H840V386H0zM${1.5 * EDGE} ${EDGE}q${-EDGE / 2} 0 ${-EDGE / 2} ${EDGE / 2}V${386 - 1.5 * EDGE}q0 ${EDGE / 2} ${EDGE / 2} ${EDGE / 2}H${840 - 1.5 * EDGE}q${EDGE / 2} 0 ${EDGE / 2} ${-EDGE / 2}V${1.5 * EDGE}q0 ${-EDGE / 2} ${-EDGE / 2} ${-EDGE / 2}z"/>`;
export const lockup = (edge: string) =>
  `<rect width="840" height="386" fill="#fffdf8"/>${frame(edge)}${name(false)}`;
/** Its foil: the edge, and everything in it. */
export const frameFoil = () => frame("#fff");
export const lockupFoil = () => name(true);

/* A row of its nodes under the title, one of each shape and every arrow the same way: the
   first one's middle, how far apart, and how big. */
const ROW = { x: 118, y: 323, apart: 170, size: 128 };

/** The back of its cards, behind John, in shades of the card's color: the edge, and the rows
    of shapes, which run on behind the title. A link picture has room for a few nodes too. */
export function cardBack(where: Where, tone: (part: number) => string) {
  const card = where === "card";
  const [w, h, k, edge] = card ? [1000, 1397, 10, 30] : [1000, 431, 6, 18];
  const { x: x0, y: y0, apart, size } = ROW;
  const middles = card ? [] : [0, 1, 2].map((i) => x0 + i * apart);
  /* The rows stop for them, so there is nothing small between them. */
  const clear = (x: number, y: number) =>
    card || x > x0 + 2.65 * apart || Math.abs(y - y0) > size / 2 + 2 * k;
  const [fill, shapes, nodes, edging] = [0.015, 0.095, 0.17, 0.17].map(tone);
  return (
    `<rect width="${w}" height="${h}" fill="${fill}"/>` +
    backRows(w - 2 * edge, h, k, shapes, edge, edge, clear) +
    rim(w, h, edge, edging) +
    middles
      .map((middle, i) =>
        at(
          middle - size / 2,
          y0 - size / 2,
          size / 100,
          node(i, 1, nodes, fill),
        ),
      )
      .join("")
  );
}
/** The foil on its front: the edge. */
export const edgeFoil = () => rim(1000, 1397, 30, "#fff");
