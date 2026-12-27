/* Three simpler things to put behind John on the dev card: solid shapes, two at most on a
   side, and nearly nothing drawn inside them. The back end is on his left and the front
   end is on his right. */
import type { Picks } from "../../data/share";
import { at, INK, line, mix, n, plate, type Tone, type Where } from "./art";

type Look = Exclude<Picks["devFront"], "A">;

/** A brace that opens to the right, made of four quarter circles, `w` by `h`. */
const brace = (w: number, h: number) => {
  const r = w / 2;
  const mid = h / 2;
  return `M${w} 0A${r} ${r} 0 0 0 ${r} ${r}V${mid - r}A${r} ${r} 0 0 1 0 ${mid}A${r} ${r} 0 0 1 ${r} ${mid + r}V${h - r}A${r} ${r} 0 0 0 ${w} ${h}`;
};
const flip = (x: number, y: number, inner: string) =>
  `<g transform="translate(${n(x)} ${n(y)}) scale(-1 1)">${inner}</g>`;

/** A database, `w` by `h`, with one cut for its lid. */
const database = (w: number, h: number, { on, off }: Tone, cut: number) => {
  const [rx, ry] = [w / 2, w * 0.17];
  return (
    `<path fill="${on}" d="M0 ${n(ry)}a${rx} ${n(ry)} 0 0 1 ${w} 0V${n(h - ry)}a${rx} ${n(ry)} 0 0 1-${w} 0z"/>` +
    line(
      `M${-cut} ${n(ry)}a${rx + cut} ${n(ry + cut)} 0 0 0 ${w + 2 * cut} 0`,
      off,
      cut,
    )
  );
};
/** A window, `w` by `h`, with one cut for its bar. */
const pane = (w: number, h: number, { on, off }: Tone, cut: number) =>
  plate(w, h, n1(w * 0.1), on) + line(`M0 ${n(h * 0.24)}H${w}`, off, cut);
const n1 = (v: number) => +v.toFixed(1);
/* What is cut out of a page of code: </> or {}, around 0 0. */
const TAG = "M-33 -37L-69 0 -33 37M33 -37L69 0 33 37M13 -45L-13 45";
const BRACES =
  "M-20 -44C-46 -44 -26 -10 -50 0C-26 10 -46 44 -20 44M20 -44C46 -44 26 -10 50 0C26 10 46 44 20 44";
/** A page of code, `w` by `h`. */
const code = (
  w: number,
  h: number,
  what: string,
  k: number,
  { on, off }: Tone,
) => plate(w, h, n1(h * 0.14), on) + at(w / 2, h / 2, k, line(what, off, 19));

/* D1: his work in one pair of braces, with a database and a window inside them. */
function braces(where: Where, both: Tone) {
  if (where === "card") {
    const b = line(brace(104, 440), both.on, 40);
    return (
      at(52, 440, 1, b) +
      flip(948, 440, b) +
      at(200, 476, 1, database(136, 176, both, 12)) +
      at(664, 482, 1, pane(136, 164, both, 12))
    );
  }
  const b = line(brace(32, 112), both.on, 13);
  return (
    at(57, 290, 1, b) +
    at(132, 290, 1, database(96, 112, both, 7)) +
    at(268, 295, 1, pane(134, 102, both, 7)) +
    flip(481, 290, b)
  );
}
/* D2: two big things, a database and a page of code. */
const pair = (where: Where, both: Tone) =>
  where === "card"
    ? at(48, 440, 1, database(240, 292, both, 15)) +
      at(690, 450, 1, code(262, 272, TAG, 1.12, both))
    : at(50, 286, 1, database(104, 120, both, 7)) +
      at(194, 292, 1, code(160, 112, TAG, 0.62, both));
/* D3: four pieces on one line that runs behind him. */
const wired = (where: Where, both: Tone) =>
  where === "card"
    ? line("M126 600V794H874V600", both.on, 16) +
      at(48, 440, 1, database(156, 190, both, 12)) +
      at(58, 726, 1, code(136, 136, BRACES, 0.78, both)) +
      at(806, 726, 1, code(136, 136, TAG, 0.7, both)) +
      at(782, 446, 1, pane(184, 178, both, 12))
    : line("M90 345H460", both.on, 9) +
      at(50, 293, 1, database(88, 104, both, 7)) +
      at(168, 301, 1, code(88, 88, BRACES, 0.52, both)) +
      at(286, 301, 1, code(88, 88, TAG, 0.46, both)) +
      at(404, 297, 1, pane(112, 96, both, 7));

export function devFront(look: Look, where: Where, field: string) {
  const both = { on: mix(field, INK, 0.115), off: field };
  return { D1: braces, D2: pair, D3: wired }[look](where, both);
}
