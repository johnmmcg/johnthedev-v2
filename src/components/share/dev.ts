/* What is behind John on the dev card: a database and a page of code in one pair of
   braces. On its link picture there is room for a row, so the two are on one wire with the
   code between them. The back end is always on the left and the front end on the right. */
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

const DRAWN: Record<Where, (tone: Tone) => string> = {
  /* Each is halfway between his ear and the brace. */
  card: (tone) =>
    braces([54, 946, 438], [92, 372, 36], tone) +
    put(tone, [
      [database, 245, 624, 0.98],
      [editor, 756, 624, 0.92],
    ]),
  /* The wire meets the middle disk just under the gap above it. */
  link: (tone) =>
    put(tone, [[database, 99, 344, 0.6]]) +
    line("M142 348H469", tone.on, 9) +
    put(tone, [
      [api, 218, 346, 0.64],
      [code, 337, 346, 0.64],
      [browser, 469, 346, 0.64],
    ]),
};

export const devFront = (where: Where, field: string) =>
  DRAWN[where]({ on: mix(field, INK, 0.115), off: field });
