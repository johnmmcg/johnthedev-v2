/* The lead card. In front, a launch in speech bubbles behind him: a list with every box
   checked, a rocket, and some code, with the talk still going on. On its back,
   three people pointing the same way. */
import { at, dot, line, plate, type Tone, type Where } from "./art";

// ---------- the front ----------
type Side = 1 | -1;
type Size = readonly [w: number, h: number];
/** A speech bubble, and a tail 40 more. The tail is `tail` along and points right (1) or
    left (-1). */
const bubble = ([w, h]: Size, tail: number, side: Side, on: string) => {
  const r = Math.min(44, h / 2);
  return `<path fill="${on}" d="M${r} 0H${w - r}A${r} ${r} 0 0 1 ${w} ${r}V${h - r}A${r} ${r} 0 0 1 ${w - r} ${h}H${tail + 26}Q${tail + 12 * side} ${h + 18} ${tail + 34 * side} ${h + 40}Q${tail - 12} ${h + 30} ${tail - 26} ${h}H${r}A${r} ${r} 0 0 1 0 ${h - r}V${r}A${r} ${r} 0 0 1 ${r} 0Z"/>`;
};

/* What is in them, each around its own middle, 0 0. */
type Piece = (tone: Tone) => string;
/** A list with every box checked. */
const list: Piece = ({ on, off }) =>
  [-54, 0, 54]
    .map(
      (y, i) =>
        plate(42, 42, 10, off, -92, y - 21) +
        line(`M-82 ${y + 1}L-74.500 ${y + 8.5} -60 ${y - 8}`, on, 8.5) +
        line(`M-26 ${y}H${[84, 48, 68][i]}`, off, 14),
    )
    .join("");
/** A rocket on its way. */
const rocket: Piece = ({ on, off }) =>
  `<g transform="translate(-1 1) rotate(45)"><g fill="${off}" stroke="${off}" stroke-width="6" stroke-linejoin="round">` +
  `<path d="M0 -98C15 -82 23 -56 22 -24L17 30H-17L-22 -24C-23 -56 -15 -82 0 -98Z"/>` +
  `<path d="M-31 -6C-43 6 -48 26 -45 52L-27 36ZM31 -6C43 6 48 26 45 52L27 36Z"/>` +
  `<path d="M-10 48H10C11 64 6 78 0 90C-6 78 -11 64 -10 48Z"/></g>` +
  dot(0, -40, 10, on) +
  "</g>";
/** `{:}` */
const code: Piece = ({ off }) =>
  line(
    "M-30 -34C-50 -34 -34 -7 -54 0C-34 7 -50 34 -30 34M30 -34C50 -34 34 -7 54 0C34 7 50 34 30 34",
    off,
    12,
  ) +
  dot(0, -15, 8.5, off) +
  dot(0, 15, 8.5, off);
/** Someone still typing. */
const typing =
  (scale: number): Piece =>
  ({ off }) =>
    [-38, 0, 38].map((x) => dot(x * scale, 0, 11 * scale, off)).join("");

/** The bubbles: on both sides of him, in a row, or stacked for the narrow space over him in
    the homepage's résumé. There each one pops in from the tip of its tail, `--tail` along,
    in the order they are written here. */
export function leadTalk(as: "sides" | "row" | "stack", tone: Tone) {
  const say = (
    x: number,
    y: number,
    scale: number,
    size: Size,
    tail: number,
    side: Side,
    piece: Piece,
  ) =>
    at(
      x,
      y,
      scale,
      `<g class="say" style="--tail:${Math.round(((tail + 34 * side) / size[0]) * 100)}%">` +
        bubble(size, tail, side, tone.on) +
        at(size[0] / 2, size[1] / 2, 1, piece(tone)) +
        "</g>",
    );
  if (as === "sides")
    return (
      say(56, 716, 1, [172, 124], 74, -1, typing(1.1)) +
      say(38, 440, 1, [272, 216], 186, 1, list) +
      say(690, 440, 1, [272, 216], 86, -1, rocket) +
      say(772, 716, 1, [172, 124], 98, 1, code)
    );
  if (as === "stack")
    return (
      say(20, 60, 1, [172, 124], 74, -1, typing(1.1)) +
      say(228, 0, 1, [272, 216], 86, -1, rocket) +
      say(20, 264, 1, [272, 216], 186, 1, list) +
      say(330, 330, 1, [172, 124], 98, 1, code)
    );
  /* It starts as talk and ends as a launch. */
  return [typing(1.5), list, rocket]
    .map((piece, i) => say(50 + i * 171, 279, 0.56, [272, 216], 86, -1, piece))
    .join("");
}
export const leadFront = (where: Where, tone: Tone) =>
  leadTalk(where === "card" ? "sides" : "row", tone);

// ---------- the back ----------
/** Three people pointing the same way. The drawing fills the band, 840 by 386. */
export const leadBack = (pointing: string) =>
  `<rect width="840" height="386" fill="#1c4a38"/><image href="${pointing}" width="840" height="386"/>`;
