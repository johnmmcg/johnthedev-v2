/* The picture on the back of each share card. It fills a band 840 by 386 across the top,
   edge to edge, on a shade of the card's color, and the words start under it. */
import type { Picks, ShareId } from "../../data/share";
import { at, INK, mix, n, PAPER } from "./art";
import { designerBack } from "./designer";
import { leadBand } from "./lead";
import type { Hand } from "./pictures";
import { resumeBack } from "./resume";
import { sheetMusic } from "./score";
import { lockup } from "./unfurl";

type Hands = readonly [down: Hand, up: Hand];

/* The site's colors, for flat shapes in John's ink line. */
const BLUE = "#a9c6ee";
const NAVY = "#30527d";
const GREEN = "#62b88f";
const YELLOW = "#f4cf5b";
const PINK = "#f4a6a0";
const RED = "#c82f41";
const CREAM = "#f1e7d0";
const inked = (inner: string, width = 5) =>
  `<g stroke="${INK}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" fill="none">${inner}</g>`;
const box = (
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  fill: string,
) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"/>`;

// ---------- dev ----------
/* The first screen's commit graph (title/scenes/Dev.astro): one digit a square, for how
   dark it is. */
const COMMITS =
  "322301223322222232324233223443344412212110111112213412344323443221111012231113412";
/** His commits: 17 weeks of squares in five shades, off the edges. */
function commitGrid() {
  const [cell, side] = [51, 39];
  const shades: string[][] = [[], [], [], [], []];
  for (let week = 0; week < 17; week++) {
    for (let day = 0; day < 8; day++) {
      shades[+COMMITS[(week * 9 + day) % 81]].push(
        `M${week * cell + 8} ${day * cell + 8}h${side - 16}v${side - 16}h-${side - 16}z`,
      );
    }
  }
  return `<g fill="#1d3a63" stroke="#1d3a63" stroke-width="16" stroke-linejoin="round">${shades.map((squares, i) => `<path opacity="${[0.14, 0.3, 0.48, 0.7, 0.94][i]}" d="${squares.join("")}"/>`).join("")}</g>`;
}
/** A database, 130 by 150 and more with its ends. */
const database = (fill: string, lid: string) =>
  `<path fill="${fill}" d="M0 24V136a65 24 0 0 0 130 0V24"/><path d="M0 62a65 24 0 0 0 130 0M0 99a65 24 0 0 0 130 0"/><ellipse cx="65" cy="24" rx="65" ry="24" fill="${lid}"/>`;
const POINTER = "M0 0V50L13 39.500 21.500 58 32 53 23.500 35 41 33z";
const BRACES =
  "M22 0C2 0 16 28 0 34C16 40 2 68 22 68M50 0C70 0 56 28 72 34C56 40 70 68 50 68";
/** The stack cut open: what people see on top, then the services, then the data. */
const layers = () =>
  `<rect width="840" height="132" fill="#d3e2f7"/><rect y="132" width="840" height="124" fill="#7da3d8"/><rect y="256" width="840" height="130" fill="${NAVY}"/>` +
  inked(
    `<path d="M-9 132H849M-9 256H849"/>` +
      box(67, 34, 320, 64, 14, PAPER) +
      `<path stroke-width="8" d="M94 66H206"/><path d="M228 50V82"/>` +
      box(423, 34, 198, 64, 18, YELLOW) +
      `<path stroke-width="8" d="M466 66H556"/>` +
      box(657, 34, 116, 64, 32, GREEN) +
      `<circle cx="741" cy="66" r="21" fill="${PAPER}"/>` +
      at(576, 74, 1, `<path fill="${PAPER}" d="${POINTER}"/>`) +
      box(67, 152, 150, 84, 16, PAPER) +
      at(113, 164, 0.82, `<path stroke-width="8" d="${BRACES}"/>`) +
      [0, 1, 2, 3]
        .map((i) => box(289 + i * 78, 166, 56, 56, 12, i ? CREAM : YELLOW))
        .join("") +
      at(
        689,
        148,
        1.3,
        `<path stroke-width="3.900" fill="${YELLOW}" d="M8 56C18 46 14 34 18 22C22 6 50 6 54 22C58 34 54 46 64 56Z"/><path stroke-width="3.900" fill="${RED}" d="M27 58a9 9 0 0 0 18 0z"/>`,
      ) +
      [67, 217, 367]
        .map((x) => at(x, 282, 0.88, database(BLUE, PAPER)))
        .join("") +
      box(545, 288, 228, 130, 12, PAPER) +
      `<path d="M545 326H773M545 364H773M622 288V400"/>`,
  );
/** One line from the database, through an API, to the button on a page. */
const wire = () =>
  inked(
    `<path stroke-width="7" d="M190 193H500"/>` +
      at(67, 106, 1.12, database(NAVY, BLUE)) +
      box(278, 128, 130, 130, 24, YELLOW) +
      at(307, 156, 1, `<path stroke-width="8" d="${BRACES}"/>`) +
      box(478, 72, 295, 242, 18, PAPER) +
      `<path d="M478 116H773"/><circle cx="504" cy="94" r="5" fill="${INK}"/><circle cx="526" cy="94" r="5" fill="${INK}"/><circle cx="548" cy="94" r="5" fill="${INK}"/><path stroke-width="8" stroke-opacity=".3" d="M512 152H700M512 182H640"/>` +
      box(510, 216, 172, 66, 18, RED) +
      `<path stroke="${PAPER}" stroke-width="9" d="M550 249H642"/>` +
      at(
        650,
        252,
        1.25,
        `<path fill="${PAPER}" stroke-width="4" d="${POINTER}"/>`,
      ),
  );

// ---------- lead ----------
/** A roadmap: the scope, the build, the checks, and a rollout that widens in steps. */
const roadmap = () => {
  const diamond = (x: number, y: number) =>
    `<path fill="${RED}" d="M${x} ${y - 25}L${x + 25} ${y} ${x} ${y + 25} ${x - 25} ${y}Z"/>`;
  return inked(
    `<path stroke-opacity=".3" stroke-width="3" d="M140 0V386M280 0V386M420 0V386M560 0V386M700 0V386"/>` +
      box(-40, 34, 250, 54, 27, BLUE) +
      diamond(250, 61) +
      box(140, 122, 280, 54, 27, YELLOW) +
      box(314, 210, 246, 54, 27, PINK) +
      diamond(600, 237) +
      [
        [440, 74],
        [514, 112],
        [626, 254],
      ]
        .map(([x, w]) => box(x, 298, w, 54, 10, PAPER))
        .join(""),
  );
};
/** Five lines that start apart and end up side by side, going one way. */
const together = () => {
  const colors = [BLUE, YELLOW, PAPER, PINK, NAVY];
  const from = [38, 116, 193, 270, 348];
  const lines = from.map(
    (y, i) =>
      `M-20 ${y}H120C300 ${y} 300 ${193 + (i - 2) * 33} 480 ${193 + (i - 2) * 33}H650`,
  );
  return inked(
    lines
      .map((d) => `<path stroke-width="38" stroke-linecap="butt" d="${d}"/>`)
      .join("") +
      colors
        .map(
          (color, i) =>
            `<path stroke="${color}" stroke-width="28" stroke-linecap="butt" d="${lines[i]}"/>`,
        )
        .join("") +
      `<path fill="${INK}" stroke-width="16" d="M654 92L765 193 654 294Z"/>`,
  );
};
/** A building going up: three floors on the left, two in their scaffold on the right, and
    a crane bringing the next piece. */
const building = () => {
  const windows = (xs: number[], ys: number[]) =>
    ys.flatMap((y) => xs.map((x) => box(x, y, 44, 44, 4, BLUE))).join("");
  const zigzag = Array.from(
    { length: 8 },
    (_, i) => `L${i % 2 ? 680 : 714} ${340 - (i + 1) * 35}`,
  ).join("");
  return inked(
    `<path fill="${CREAM}" d="M107 340V106H350V184H506V340z"/>` +
      `<path d="M107 184H350M107 262H506"/>` +
      windows([133, 207, 281], [124, 202]) +
      windows([133, 281], [280]) +
      windows([372, 440], [202, 280]) +
      `<path fill="${RED}" d="M206 340V294a23 23 0 0 1 46 0V340z"/>` +
      `<path stroke-width="4" d="M506 184L572 262M572 184L506 262M506 262L572 340M572 262L506 340"/>` +
      `<path stroke-width="7" d="M360 160V340M428 160V340M506 160V340M572 160V340"/>` +
      [184, 262].map((y) => box(346, y - 6, 240, 13, 4, YELLOW)).join("") +
      `<path stroke-width="4" d="M680 340${zigzag}"/><path stroke-width="6" d="M680 340V46M714 340V46"/>` +
      `<path stroke-width="4" d="M428 46V66L392 86M428 66L464 86"/>` +
      `<g>${box(384, 86, 88, 62, 4, CREAM)}${box(408, 98, 40, 38, 4, BLUE)}</g>` +
      box(398, 30, 375, 18, 4, YELLOW) +
      box(738, 48, 35, 34, 4, NAVY) +
      `<path d="M-9 340H849"/>`,
  );
};

// ---------- product mind ----------
/** One page of the product scene's A and B, 56 by 72, with its letter on a small label. */
function page(kind: "A" | "B") {
  const lines = (y: number, count: number) =>
    Array.from(
      { length: count },
      (_, i) => `<path d="M8 ${y + i * 5}h${i === count - 1 ? 24 : 40}"/>`,
    ).join("");
  const picture = (y: number) =>
    `<rect x="8" y="${y}" width="40" height="18" rx="2" fill="#f4cf5b" stroke="${INK}"/>`;
  const body =
    kind === "A"
      ? `${lines(25.5, 4)}${picture(47)}`
      : `${picture(24.5)}${lines(49.5, 4)}`;
  return (
    `<rect x=".750" y=".750" width="54.500" height="70.500" rx="7" fill="${PAPER}" stroke="${INK}" stroke-width="1.500"/>` +
    `<rect x="8" y="7" width="13" height="13" rx="3.500" fill="${INK}"/>` +
    `<text x="14.500" y="16.900" text-anchor="middle" font-family="Hanken Grotesk,system-ui,sans-serif" font-weight="700" font-size="9.500" fill="${PAPER}">${kind}</text>` +
    `<g stroke="${INK}" stroke-width="2" fill="none">${body}</g>`
  );
}

/* Behind the vote, tone on tone: question marks, and lines going up and down. Each is 48
   across, from its middle. */
const DOUBTS = [
  "M-11 -10C-11 -26 13 -26 12 -9C11.500 2 0 1 0 12M0 23v.1",
  "M-22 14L-7 0 3 7 21 -14M7 -15H22V0",
  "M-11 -10C-11 -26 13 -26 12 -9C11.500 2 0 1 0 12M0 23v.1",
  "M-22 -14L-7 0 3 -7 21 14M7 15H22V0",
];
function doubts(color: string) {
  const [across, down] = [84, 77.2];
  let marks = "";
  for (let row = 0; row < 5; row++)
    for (let i = 0; i < 11; i++) {
      const x = i * across + (row % 2 ? across / 2 : 0);
      // None behind the hands and pages, where only a corner of one would show.
      if (row % 4 && x > 105 && x < 735) continue;
      marks += at(
        x,
        (row + 0.5) * down,
        0.86,
        `<path d="${DOUBTS[(i + row * 2 + (row >> 1)) % 4]}"/>`,
      );
    }
  return `<g fill="none" stroke="${color}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round">${marks}</g>`;
}
/** The two pages, with a thumb down for one and a thumb up for the other. */
function vote(field: string, [down, up]: Hands) {
  const hand = ({ src, tall }: Hands[number], x: number, y: number) =>
    `<image href="${src}" x="${x}" y="${y}" width="272" height="${n(272 * tall)}"/>`;
  return (
    doubts(mix(field, INK, 0.17)) +
    hand(down, -92, 74) +
    hand(up, 660, 114) +
    at(204, 58, 3.75, page("A")) +
    at(426, 58, 3.75, page("B"))
  );
}

/** The picture on a card's back, for the words picked (data/share.ts). */
export function backBand(
  id: ShareId,
  field: string,
  look: Picks,
  hands: Hands,
) {
  const ground = mix(field, INK, 0.1);
  const picture = () => {
    switch (id) {
      case "dev":
        return { A: layers, B: wire, C: () => at(-7.5, -5, 1, commitGrid()) }[
          look.dev
        ]();
      case "lead":
        switch (look.leadBack) {
          case "A":
            return roadmap();
          case "B":
            return together();
          case "C":
            return building();
          default:
            return leadBand(look.leadBack, field);
        }
      case "product":
        return vote(field, hands);
      case "designer":
        return designerBack(look.designerBack);
      case "puzzle":
        return lockup(look.puzzleBack, ground);
      case "resume":
        return resumeBack(look.resumeBack);
      case "ai":
        return sheetMusic(look.aiBack);
      default:
        return "";
    }
  };
  return `<rect width="840" height="386" fill="${ground}"/>${picture()}`;
}
