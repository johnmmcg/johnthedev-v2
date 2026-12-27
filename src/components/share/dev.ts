/* What is behind John on the dev card, still being chosen: his work in one pair of braces
   (D1 to D3), or its pieces on one wire (E1 to E3). The back end is on his left and the
   front end is on his right, and each side mirrors the other: the same middles, and the
   same weight. */
import type { Picks } from "../../data/share";
import {
  at,
  dot,
  INK,
  line,
  mix,
  n,
  plate,
  type Tone,
  type Where,
} from "./art";

/* Every piece is drawn around its own middle, 0 0, about 160 across. */
type Piece = (tone: Tone) => string;

const TAG = "M-33 -37L-69 0 -33 37M33 -37L69 0 33 37M13 -45L-13 45";
const CURLY =
  "M-20 -44C-46 -44 -26 -10 -50 0C-26 10 -46 44 -20 44M20 -44C46 -44 26 -10 50 0C26 10 46 44 20 44";

/** A database: three disks, and a light on the lower two. */
const database: Piece = ({ on, off }) => {
  const [w, h, ry] = [140, 172, 24];
  const [top, step] = [-h / 2 + ry, (h - 2 * ry) / 3];
  const edge = (i: number) =>
    line(
      `M${-w / 2 - 9} ${n(top + i * step)}a${w / 2 + 9} ${ry + 7} 0 0 0 ${w + 18} 0`,
      off,
      9,
    );
  return (
    `<path fill="${on}" d="M${-w / 2} ${top}a${w / 2} ${ry} 0 0 1 ${w} 0V${h / 2 - ry}a${w / 2} ${ry} 0 0 1-${w} 0z"/>` +
    [0, 1, 2].map(edge).join("") +
    [0, 1, 2]
      .map((i) => dot(-42, top + (i + 0.5) * step + 24, 6.5, off))
      .join("")
  );
};
/** The frame of a window, `w` by `h`, with its bar and three dots. */
const frame = (w: number, h: number, { on, off }: Tone) =>
  plate(w, h, 16, on, -w / 2, -h / 2) +
  line(`M${-w / 2} ${-h / 2 + 34}H${w / 2}`, off, 8) +
  [20, 38, 56].map((x) => dot(x - w / 2, -h / 2 + 16.5, 5.5, off)).join("");
/** A page: a picture, two lines, and a button. */
const browser: Piece = (tone) =>
  frame(172, 150, tone) +
  plate(58, 72, 8, tone.off, -68, -23) +
  line("M12 -12H64M12 10H46", tone.off, 10) +
  plate(58, 20, 10, tone.off, 7, 29);
/** A window with code in it. */
const editor: Piece = (tone) =>
  frame(172, 150, tone) + at(0, 18, 0.72, line(TAG, tone.off, 17));
/** Two servers. */
const server: Piece = ({ on, off }) =>
  [-38, 38]
    .map(
      (y) =>
        plate(156, 66, 15, on, -78, y - 33) +
        dot(-51, y, 8, off) +
        dot(-26, y, 8, off) +
        line(`M12 ${y}H52`, off, 10),
    )
    .join("");
/** The same page on a phone. */
const phone: Piece = ({ on, off }) =>
  plate(92, 160, 19, on, -46, -80) +
  line("M-9 -64H9", off, 6) +
  plate(58, 46, 8, off, -29, -48) +
  line("M-24 17H24M-24 37H6", off, 9) +
  plate(58, 16, 8, off, -29, 52);
/** A square tile, 132 across, with something cut out of it. */
const tile =
  (d: string, k: number): Piece =>
  ({ on, off }) =>
    plate(132, 132, 20, on, -66, -66) + at(0, 0, k, line(d, off, 18));
const api = tile(CURLY, 0.8);
const code = tile(TAG, 0.7);

type Placed = readonly [piece: Piece, x: number, y: number, scale: number];
const put = (tone: Tone, pieces: readonly Placed[]) =>
  pieces.map(([piece, x, y, k]) => at(x, y, k, piece(tone))).join("");

// ---------- in braces ----------
/** A pair of braces, each `w` by `h`, from x0 to x1 and from `y` down. */
function braces(
  [x0, x1, y]: readonly [number, number, number],
  [w, h, width]: readonly [number, number, number],
  { on }: Tone,
) {
  const r = w / 2;
  const mid = h / 2;
  const one = line(
    `M${w} 0A${r} ${r} 0 0 0 ${r} ${r}V${mid - r}A${r} ${r} 0 0 1 0 ${mid}A${r} ${r} 0 0 1 ${r} ${mid + r}V${h - r}A${r} ${r} 0 0 0 ${w} ${h}`,
    on,
    width,
  );
  return (
    at(x0, y, 1, one) +
    `<g transform="translate(${x1} ${y}) scale(-1 1)">${one}</g>`
  );
}
/* One big thing on each side of him, halfway between his ear and the brace. */
const inBraces = (left: Piece, right: Piece) => ({
  card: (tone: Tone) =>
    braces([54, 946, 438], [92, 372, 36], tone) +
    put(tone, [
      [left, 245, 624, 0.98],
      [right, 756, 624, 0.92],
    ]),
  link: (tone: Tone) =>
    braces([57, 437, 290], [32, 112, 13], tone) +
    put(tone, [
      [left, 166, 346, 0.64],
      [right, 312, 346, 0.68],
    ]),
});

// ---------- on a wire ----------
const wire = (d: string, { on }: Tone, width: number) => line(d, on, width);

const DRAWN: Record<
  Picks["devFront"],
  Record<Where, (tone: Tone) => string>
> = {
  D1: inBraces(database, browser),
  D2: inBraces(server, editor),
  /* Two smaller things on each side, one over the other. */
  D3: {
    card: (tone) =>
      braces([54, 946, 438], [92, 424, 36], tone) +
      put(tone, [
        [database, 256, 528, 0.78],
        [server, 230, 710, 0.78],
        [browser, 744, 528, 0.78],
        [phone, 770, 710, 0.86],
      ]),
    link: (tone) =>
      braces([57, 548, 290], [32, 112, 13], tone) +
      put(tone, [
        [server, 150, 346, 0.56],
        [database, 259, 346, 0.56],
        [browser, 372, 346, 0.56],
        [phone, 472, 346, 0.58],
      ]),
  },
  /* E1: a database and a page, each with its code under it. */
  E1: {
    card: (tone) =>
      wire("M136 560V794H864V560", tone, 15) +
      put(tone, [
        [database, 136, 534, 1.08],
        [api, 136, 772, 1.06],
        [browser, 864, 534, 1.06],
        [code, 864, 772, 1.06],
      ]),
    link: (tone) =>
      wire("M100 346H500", tone, 9) +
      put(tone, [
        [database, 96, 346, 0.62],
        [api, 220, 346, 0.68],
        [code, 344, 346, 0.68],
        [browser, 482, 346, 0.68],
      ]),
  },
  /* E2: the wire turns a corner on each side, so the four are not in columns. */
  E2: {
    card: (tone) =>
      wire(
        "M124 540V640A44 44 0 0 0 168 684H832A44 44 0 0 0 876 640V540",
        tone,
        15,
      ) +
      put(tone, [
        [server, 128, 512, 1],
        [database, 252, 684, 0.8],
        [browser, 872, 512, 0.98],
        [phone, 748, 684, 0.86],
      ]),
    link: (tone) =>
      wire("M100 346H500", tone, 9) +
      put(tone, [
        [server, 100, 346, 0.62],
        [database, 232, 346, 0.6],
        [browser, 366, 346, 0.64],
        [phone, 484, 346, 0.64],
      ]),
  },
  /* E3: three on each side. */
  E3: {
    card: (tone) =>
      wire("M124 500V824H876V500", tone, 14) +
      put(tone, [
        [database, 124, 502, 0.8],
        [server, 124, 664, 0.86],
        [api, 124, 824, 0.92],
        [phone, 876, 502, 0.86],
        [browser, 876, 664, 0.8],
        [code, 876, 824, 0.92],
      ]),
    link: (tone) =>
      wire("M96 346H488", tone, 8) +
      put(tone, [
        [server, 96, 346, 0.5],
        [database, 197, 346, 0.5],
        [api, 292, 346, 0.5],
        [code, 385, 346, 0.5],
        [browser, 488, 346, 0.5],
      ]),
  },
};

export const devFront = (
  look: Picks["devFront"],
  where: Where,
  field: string,
) => DRAWN[look][where]({ on: mix(field, INK, 0.115), off: field });
