/* The lead card. In front, a launch in speech bubbles behind him: a list with every box
   checked, a rocket, and some code, with the talk still going on. The picture on its back is
   still being chosen. */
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
    the homepage's résumé. */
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
      bubble(size, tail, side, tone.on) +
        at(size[0] / 2, size[1] / 2, 1, piece(tone)),
    );
  if (as === "sides")
    return (
      say(38, 440, 1, [272, 216], 186, 1, list) +
      say(690, 440, 1, [272, 216], 86, -1, rocket) +
      say(56, 716, 1, [172, 124], 74, -1, typing(1.1)) +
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
export const leadFront = (where: Where, field: string) =>
  leadTalk(where === "card" ? "sides" : "row", {
    on: mix(field, INK, 0.14),
    off: field,
  });

// ---------- the back ----------
/* The band is 840 by 386, edge to edge. */
const GREEN = "#1c4a38";
const CORAL = "#ff9676";
const BUTTER = "#f7c85a";
const MINT = "#8fd9b6";
const BLUE = "#a9c6ee";
const ground = (color: string) =>
  `<rect width="840" height="386" fill="${color}"/>`;
const inked = (inner: string, width = 5) =>
  `<g ${ROUND} stroke="${INK}" stroke-width="${width}">${inner}</g>`;
const word = (
  says: string,
  x: number,
  y: number,
  size: number,
  color = INK,
  anchor = "start",
) =>
  `<text x="${n(x)}" y="${n(y)}" text-anchor="${anchor}" font-family="Hanken Grotesk,system-ui,sans-serif" font-weight="700" font-size="${size}" letter-spacing="-.5" fill="${color}" stroke="none">${says}</text>`;

/** A: a trail sign with every board pointing at the same summit. */
function sign() {
  const boards = [
    ["design", 64, 262, CORAL],
    ["legal", 150, 236, BUTTER],
    ["business", 236, 300, MINT],
  ] as const;
  const post = 176;
  return (
    ground(BLUE) +
    `<path fill="#6fa38c" d="M330 386L470 236 540 296 664 122 730 206 762 176 860 290V386z"/>` +
    `<path fill="${PAPER}" d="M664 122L614 192 640 184 662 204 686 180 714 186z"/>` +
    `<path fill="#3f7a62" d="M-10 386V352C120 326 260 330 400 352 560 376 700 330 850 340V386z"/>` +
    inked(
      `<path d="M664 124V52"/><path fill="${CORAL}" d="M664 54H716L704 70 716 88H664z"/>` +
        `<path fill="#b98755" d="M${post - 15} 400V44a15 15 0 0 1 30 0V400z"/>` +
        boards
          .map(
            ([says, y, w, color]) =>
              `<path fill="${color}" d="M${post - 86} ${y}H${post - 86 + w}L${post - 50 + w} ${y + 33} ${post - 86 + w} ${y + 66}H${post - 86}z"/>` +
              word(says, post - 62, y + 46, 40),
          )
          .join(""),
    )
  );
}

const CURSOR = "M0 0L18 62 32 37 60 27z";
/** B: everyone's cursor in one file, all on the same button. */
function cursors() {
  const people = [
    ["legal", 520, 96, CORAL],
    ["design", 350, 176, BUTTER],
    ["business", 566, 226, MINT],
  ] as const;
  let dots = "";
  for (let y = 26; y < 386; y += 48)
    for (let x = 36; x < 840; x += 48) dots += dot(x, y, 3, "#33624f");
  return (
    ground(GREEN) +
    dots +
    inked(
      `<rect x="66" y="58" width="420" height="142" rx="71" fill="${PAPER}"/>` +
        word("Launch", 276, 153, 74, INK, "middle"),
    ) +
    people
      .map(([says, x, y, color]) =>
        at(
          x,
          y,
          1,
          inked(
            `<path fill="${color}" d="${CURSOR}"/><rect x="42" y="66" width="${says.length * 21 + 42}" height="58" rx="14" fill="${color}"/>` +
              word(says, 62, 107, 36),
          ),
        ),
      )
      .join("")
  );
}

/* A hand pointing right, 236 long from its cuff. */
const HAND =
  "M0 16C28 14 52 4 84 6L206 10C228 11 228 45 206 45L132 44C152 45 152 73 134 73 148 76 146 99 128 99 138 103 134 122 118 122L66 122C40 122 26 112 0 110Z";
const FOLDS = "M132 44H102M134 73H104M128 99H102";
const THUMB =
  "M46 30C70 24 86 34 108 34 132 34 136 58 112 60 90 62 74 62 62 74";
/** C: three hands, three sleeves, one way, and no one in front. */
function hands() {
  const rows = [
    [548, 15, BLUE],
    [548, 137, BUTTER],
    [548, 259, MINT],
  ] as const;
  return (
    ground(GREEN) +
    rows
      .map(([x, y, color]) =>
        at(
          x,
          y,
          0.92,
          inked(
            `<path fill="${color}" d="M-620 6H-22V116H-620z"/><rect x="-34" y="0" width="38" height="122" rx="10" fill="${color}"/>` +
              `<path fill="${PAPER}" d="${HAND}"/><path d="${FOLDS}"/><path fill="${PAPER}" d="${THUMB}"/>`,
          ),
        ),
      )
      .join("")
  );
}

/** D: a crew from above, every oar on the same stroke. */
function crew() {
  const seats = [250, 350, 450, 550];
  const shirts = [CORAL, BUTTER, MINT, BLUE];
  const oar = (x: number, side: Side) =>
    `<path stroke-width="8" stroke="${PAPER}" d="M${x} ${193 + side * 24}L${x - 52} ${193 + side * 132}"/>` +
    `<path fill="${CORAL}" transform="translate(${x - 52} ${193 + side * 132}) rotate(${side * 26})" d="M-11 ${side < 0 ? -58 : 0}h22v58h-22z"/>`;
  return (
    ground("#2f6f8f") +
    [
      [40, 70, 130],
      [610, 60, 150],
      [700, 320, 110],
      [90, 330, 90],
    ]
      .map(([x, y, w]) => line(`M${x} ${y}h${w}`, "#4b89a6", 8))
      .join("") +
    `<g transform="translate(420 193) rotate(-6) scale(.86) translate(-420 -193)">` +
    line("M40 160L-60 120M40 226L-60 266M10 193H-60", "#7fb3cb", 8) +
    inked(
      seats.map((x) => oar(x, -1) + oar(x, 1)).join("") +
        `<path fill="${PAPER}" d="M56 193C80 156 160 146 300 146H520C650 146 730 170 792 193 730 216 650 240 520 240H300C160 240 80 230 56 193Z"/>` +
        seats
          .map(
            (x, i) =>
              `<path fill="${shirts[i]}" d="M${x - 18} 193c0-34 10-42 20-42s20 8 20 42-10 42-20 42-20-8-20-42z"/><circle cx="${x + 2}" cy="193" r="19" fill="${INK}"/>`,
          )
          .join("") +
        `<path fill="${INK}" d="M128 193c0-32 10-40 19-40s19 8 19 40-10 40-19 40-19-8-19-40z"/><circle cx="147" cy="193" r="19" fill="${INK}" stroke="${PAPER}" stroke-width="3"/>` +
        `<path d="M664 174v38"/>`,
    ) +
    "</g>"
  );
}

export const leadBand = (which: Picks["leadBack"]) =>
  ({ A: sign, B: cursors, C: hands, D: crew })[which]();
