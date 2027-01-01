/* The UX designer's card: what is on the canvas behind him, and the form on its back. */
import { at, INK, n, PAPER, ROUND, type Where } from "./art";

const BLUE = "#a9c6ee";
const YELLOW = "#f4cf5b";
const GREEN = "#62b88f";

// ---------- behind him ----------
type Tone = (part: number) => string;
/** On the card, he is what's selected: a frame around him with a square on each corner. */
function selected(tone: Tone) {
  const deep = tone(0.27);
  const square = (x: number, y: number) =>
    `<rect x="${x - 19}" y="${y - 19}" width="38" height="38" rx="5" fill="${deep}" stroke="${deep}" stroke-width="9"/>`;
  return (
    `<path d="M80 1160V440H920V1160" ${ROUND} stroke="${deep}" stroke-width="9"/>` +
    square(80, 440) +
    square(920, 440) +
    square(80, 680) +
    square(920, 680)
  );
}
/** On its link picture, the screens of a flow, one after another, as plain wireframes. */
function flow(tone: Tone, field: string) {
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
  return (
    [start, fill, done]
      .map((piece, i) => at(54 + i * 168, 254, 0.53, piece))
      .join("") +
    arrow(164, 334, 0.7) +
    arrow(332, 334, 0.7)
  );
}
/** What goes over the canvas's dots. */
export const canvas = (where: Where, tone: Tone, field: string) =>
  where === "card" ? selected(tone) : flow(tone, field);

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
const icons = [
  `<circle cx="0" cy="-13" r="13"/><path d="M-25 25C-25 -1 25 -1 25 25z"/>`,
  `<rect x="-28" y="-20" width="56" height="40" rx="6"/><path d="M-26 -15L0 6 26 -15"/>`,
  `<rect x="-17" y="-29" width="34" height="58" rx="8"/><path d="M-4 18H4"/>`,
];
const rows = [122, 218, 314];
/* The middle one is a step to the right, so each has room to be large. */
const [size, left] = [104, [48, 196, 48]];
/** The check at the end of a field. */
const check = (y: number, color: string) =>
  `<path stroke="${color}" stroke-width="8" d="M690 ${y + 1}l10 10 18 -23"/>`;
/** A form on a phone that is filled in already: each piece of what's known goes to its
    field. */
export function designerBack() {
  /* The three tiles, with what is known on each. */
  const known = rows.map(
    (y, i) =>
      box(left[i], y - size / 2, size, size, 26, [YELLOW, BLUE, GREEN][i]) +
      `<g transform="translate(${left[i] + size / 2} ${y}) scale(1.2)" stroke-width="4.200" fill="${PAPER}">${icons[i]}</g>`,
  );
  const wide = [150, 184, 118];
  return inked(
    box(402, 30, 371, 460, 46, PAPER) +
      bar(560, 58, 55, 8) +
      rows
        .map(
          (y, i) =>
            `<path stroke-width="8" d="M${left[i] + size / 2} ${y}H436"/>`,
        )
        .join("") +
      rows
        .map(
          (y, i) =>
            known[i] +
            box(436, y - 37, 303, 74, 14, PAPER) +
            bar(464, y, wide[i], 10) +
            check(y, "#0c4532"),
        )
        .join(""),
  );
}
/** Its foil: the tiles around their icons, and the checks. */
export const designerTiles = () =>
  rows
    .map(
      (y, i) =>
        `<g stroke="#000" stroke-width="5">${box(left[i], y - size / 2, size, size, 26, "#ccc")}<g ${ROUND} transform="translate(${left[i] + size / 2} ${y}) scale(1.2)" stroke-width="4.200"><g fill="#000">${icons[i]}</g></g></g>`,
    )
    .join("");
export const designerChecks = () =>
  `<g ${ROUND}>${rows.map((y) => check(y, "#fff")).join("")}</g>`;
