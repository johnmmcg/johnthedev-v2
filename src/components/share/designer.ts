/* The UX designer's card: what is on the canvas behind him, and the pictures on its back,
   each with a form that is already filled in. */
import type { Letter } from "../../data/share";
import { at, INK, n, PAPER, ROUND, type Where } from "./art";

const BLUE = "#a9c6ee";
const YELLOW = "#f4cf5b";
const GREEN = "#62b88f";
const POINTER = "M0 0V50L13 39.500 21.500 58 32 53 23.500 35 41 33z";

// ---------- behind him ----------
type Tone = (part: number) => string;
/** A: a curve drawn with the pen: square points, round handles. */
function pen(where: Where, tone: Tone, field: string) {
  const [curve, points, handles, k] =
    where === "card"
      ? ([
          "M-30 1010C-30 800 -20 500 150 500C330 500 330 880 560 880C800 880 730 470 872 470C960 470 1000 540 1040 640",
          [
            [150, 500],
            [872, 470],
          ],
          [
            [44, 500, 268, 500],
            [768, 470, 962, 470],
          ],
          1,
        ] as const)
      : ([
          "M-20 420C20 300 60 290 130 290C230 290 230 392 330 392C430 392 430 290 520 290C600 290 620 350 660 420",
          [
            [130, 290],
            [330, 392],
            [520, 290],
          ],
          [
            [66, 290, 194, 290],
            [266, 392, 394, 392],
            [456, 290, 584, 290],
          ],
          0.62,
        ] as const);
  const deep = tone(0.27);
  return (
    `<path d="${curve}" ${ROUND} stroke="${tone(0.19)}" stroke-width="${n(15 * k)}"/>` +
    handles
      .map(
        ([x0, y0, x1, y1]) =>
          `<path d="M${x0} ${y0}L${x1} ${y1}" ${ROUND} stroke="${deep}" stroke-width="${n(6 * k)}"/><circle cx="${x0}" cy="${y0}" r="${n(13 * k)}" fill="${deep}"/><circle cx="${x1}" cy="${y1}" r="${n(13 * k)}" fill="${deep}"/>`,
      )
      .join("") +
    points
      .map(
        ([x, y]) =>
          `<rect x="${n(x - 19 * k)}" y="${n(y - 19 * k)}" width="${n(38 * k)}" height="${n(38 * k)}" rx="${n(5 * k)}" fill="${field}" stroke="${deep}" stroke-width="${n(9 * k)}"/>`,
      )
      .join("")
  );
}
/** B: he is what's selected: a frame around him with a square on each corner. */
function selected(where: Where, tone: Tone, field: string) {
  const card = where === "card";
  const [x0, x1, y0, y1, k] = card
    ? [80, 920, 440, 1160, 1]
    : [548, 966, 92, 520, 0.6];
  const deep = tone(0.27);
  const square = (x: number, y: number) =>
    `<rect x="${n(x - 19 * k)}" y="${n(y - 19 * k)}" width="${n(38 * k)}" height="${n(38 * k)}" rx="${n(5 * k)}" fill="${field}" stroke="${deep}" stroke-width="${n(9 * k)}"/>`;
  const middle = card ? 680 : 222;
  return (
    `<path d="M${x0} ${y1}V${y0}H${x1}V${y1}" ${ROUND} stroke="${deep}" stroke-width="${n(9 * k)}"/>` +
    square(x0, y0) +
    square(x1, y0) +
    square(x0, middle) +
    square(x1, middle)
  );
}
/** C: the screens of a flow, one after another, as plain wireframes. */
function flow(where: Where, tone: Tone, field: string) {
  const on = tone(0.15);
  const line = (d: string, width: number, color = field) =>
    `<path d="${d}" ${ROUND} stroke="${color}" stroke-width="${width}"/>`;
  const box = (x: number, y: number, w: number, h: number, r: number) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${field}"/>`;
  /* Each 170 by 300. */
  const screen = (inner: string) =>
    `<rect width="170" height="300" rx="24" fill="${on}"/>${inner}`;
  const start = screen(
    box(24, 28, 122, 104, 12) +
      line("M30 164H140M30 192H104", 12) +
      box(24, 228, 122, 44, 14),
  );
  const fill = screen(
    line("M30 38H92", 12) +
      [68, 128, 188].map((y) => box(24, y, 122, 40, 10)).join("") +
      [88, 148, 208].map((y) => line(`M42 ${y}H98`, 9, on)).join("") +
      box(24, 248, 122, 28, 14),
  );
  const done = screen(
    `<circle cx="85" cy="112" r="50" fill="${field}"/>` +
      line("M62 113L79 130 110 96", 13, on) +
      line("M40 200H130M58 230H112", 12),
  );
  const arrow = (x: number, y: number, k: number) =>
    at(x, y, k, line("M0 0H46M28 -18L46 0 28 18", 11, tone(0.2)));
  return where === "card"
    ? at(34, 440, 0.98, start) +
        at(800, 440, 0.98, fill) +
        at(800, 764, 0.98, done)
    : [start, fill, done]
        .map((piece, i) => at(54 + i * 168, 254, 0.53, piece))
        .join("") +
        arrow(164, 334, 0.7) +
        arrow(332, 334, 0.7);
}
/** What goes over the canvas's dots. */
export const canvas = (
  where: Where,
  which: Letter,
  tone: Tone,
  field: string,
) => ({ A: pen, B: selected, C: flow })[which](where, tone, field);

// ---------- the back ----------
const inked = (inner: string, width = 5) =>
  `<g ${ROUND} stroke="${INK}" stroke-width="${width}">${inner}</g>`;
const box = (
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  fill: string,
) =>
  `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" rx="${n(r)}" fill="${fill}"/>`;
const bar = (x: number, y: number, long: number, thick: number, faint = 1) =>
  `<path stroke-width="${n(thick)}"${faint < 1 ? ` stroke-opacity="${faint}"` : ""} d="M${n(x)} ${n(y)}h${n(long)}"/>`;
/** One field, `w` wide and 64 tall under its label, filled in and checked. */
const field = (x: number, y: number, w: number, says: number, label = 0.4) =>
  bar(x + 3, y, says * label, 8, 0.5) +
  box(x, y + 20, w, 64, 12, PAPER) +
  bar(x + 24, y + 52, says, 9) +
  `<path stroke="#0c4532" stroke-width="7" d="M${n(x + w - 42)} ${n(y + 53)}l9 9 16 -20"/>`;
/** How far along: `parts` of them, the first `done` filled. */
const steps = (
  x: number,
  y: number,
  w: number,
  parts: number,
  done: number,
) => {
  const each = (w - (parts - 1) * 20) / parts;
  return Array.from({ length: parts }, (_, i) =>
    bar(x + 5 + i * (each + 20), y, each - 10, 10, i < done ? 1 : 0.25),
  ).join("");
};

/** A: an email, and the form its button opens. */
const email = () =>
  inked(
    /* The email. */
    box(67, 58, 322, 270, 20, PAPER) +
      `<circle cx="119" cy="110" r="25" fill="${YELLOW}"/>` +
      bar(164, 100, 108, 11) +
      bar(164, 124, 66, 8, 0.4) +
      `<path stroke-width="4" d="M67 156H389"/>` +
      bar(98, 188, 250, 8, 0.4) +
      bar(98, 214, 186, 8, 0.4) +
      box(96, 244, 178, 58, 16, BLUE) +
      bar(132, 273, 104, 10) +
      /* The form. */
      box(473, 34, 300, 420, 20, PAPER) +
      steps(501, 66, 244, 4, 1) +
      field(501, 102, 244, 112) +
      field(501, 206, 244, 142) +
      field(501, 310, 244, 96) +
      /* From one to the other. */
      `<path stroke-width="8" d="M274 273H342C430 273 392 154 456 154M434 132L458 154 434 176"/>` +
      at(
        236,
        280,
        1.12,
        `<path fill="${PAPER}" stroke-width="4.500" d="${POINTER}"/>`,
      ),
  );

/** B: the same form on a desktop and on a phone. */
const both = () =>
  inked(
    box(67, 38, 560, 420, 20, PAPER) +
      `<path d="M67 86H627"/>` +
      [97, 121, 145]
        .map((x) => `<circle cx="${x}" cy="62" r="5.500" fill="${INK}"/>`)
        .join("") +
      steps(103, 122, 392, 4, 1) +
      field(103, 158, 186, 84) +
      field(309, 158, 186, 70) +
      field(103, 266, 392, 176, 0.3) +
      box(535, 72, 238, 440, 34, PAPER) +
      bar(632, 96, 44, 8) +
      steps(561, 126, 186, 4, 1) +
      field(561, 158, 186, 84) +
      field(561, 266, 186, 70),
  );

/** C: what's already known, each piece going to its field. */
const known = () => {
  const rows = [84, 193, 302];
  const icons = [
    `<circle cx="0" cy="-13" r="13"/><path d="M-25 25C-25 -1 25 -1 25 25z"/>`,
    `<rect x="-28" y="-20" width="56" height="40" rx="6"/><path d="M-26 -15L0 6 26 -15"/>`,
    `<rect x="-17" y="-29" width="34" height="58" rx="8"/><path d="M-4 18H4"/>`,
  ];
  const wide = [206, 262, 160];
  return inked(
    box(330, -30, 443, 460, 0, PAPER) +
      rows.map((y) => `<path stroke-width="8" d="M150 ${y}H366"/>`).join("") +
      rows
        .map(
          (y, i) =>
            box(67, y - 43, 86, 86, 22, [YELLOW, BLUE, GREEN][i]) +
            `<g transform="translate(110 ${y})" fill="${PAPER}">${icons[i]}</g>` +
            box(366, y - 38, 371, 76, 14, PAPER) +
            bar(394, y, wide[i], 10) +
            `<path stroke="#0c4532" stroke-width="8" d="M688 ${y + 1}l10 10 18 -23"/>`,
        )
        .join(""),
  );
};
export const designerBack = (which: Letter) =>
  ({ A: email, B: both, C: known })[which]();
