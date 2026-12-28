/* The picture on the back of each share card. It fills a band 840 by 386 across the top,
   edge to edge, on a shade of the card's color, and the words start under it. */
import type { ShareId } from "../../data/share";
import { at, INK, mix, n, PAPER } from "./art";
import { designerBack } from "./designer";
import { leadBack } from "./lead";
import type { Drawn } from "./pictures";
import { resumeBack } from "./resume";
import { sheetMusic } from "./score";
import { lockup } from "./unfurl";

// ---------- dev ----------
/* The first screen's commit graph (title/scenes/Dev.astro): one digit a square, for how
   dark it is. */
const COMMITS =
  "322301223322222232324233223443344412212110111112213412344323443221111012231113412";
/** His commits: 17 weeks of squares in five shades, off the edges. */
function commits() {
  const [cell, side] = [51, 39];
  const shades: string[][] = [[], [], [], [], []];
  for (let week = 0; week < 17; week++) {
    for (let day = 0; day < 8; day++) {
      shades[+COMMITS[(week * 9 + day) % 81]].push(
        `M${week * cell + 8} ${day * cell + 8}h${side - 16}v${side - 16}h-${side - 16}z`,
      );
    }
  }
  return shades.map((squares) => squares.join(""));
}
const squares = (color: string, inner: string) =>
  at(
    -7.5,
    -5,
    1,
    `<g fill="${color}" stroke="${color}" stroke-width="16" stroke-linejoin="round">${inner}</g>`,
  );
const commitGrid = () =>
  squares(
    "#1d3a63",
    commits()
      .map(
        (d, i) =>
          `<path opacity="${[0.14, 0.3, 0.48, 0.7, 0.94][i]}" d="${d}"/>`,
      )
      .join(""),
  );
// ---------- product mind ----------
/** A page's letter on its small label. */
const label = (letter: string, fill: string, on: string) =>
  `<rect x="8" y="7" width="13" height="13" rx="3.500" fill="${fill}"/><text x="14.500" y="16.900" text-anchor="middle" font-family="Hanken Grotesk,system-ui,sans-serif" font-weight="700" font-size="9.500" fill="${on}">${letter}</text>`;
/** One page of the product scene's A and B, 56 by 72. */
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
    label(kind, INK, PAPER) +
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
function vote(field: string, [down, up]: Drawn["hands"]) {
  const hand = ({ src, tall }: Drawn["hands"][number], x: number, y: number) =>
    `<image href="${src}" x="${x}" y="${y}" width="272" height="${n(272 * tall)}"/>`;
  return (
    doubts(mix(field, INK, 0.17)) +
    hand(down, -92, 74) +
    hand(up, 660, 114) +
    at(204, 58, 3.75, page("A")) +
    at(426, 58, 3.75, page("B"))
  );
}

/* The foil on these two: his busiest days, and each page's label and picture. */
export const devFoil = () => squares("#fff", `<path d="${commits()[4]}"/>`);
export const productFoil = () =>
  [47, 24.5]
    .map((y, i) =>
      at(
        [204, 426][i],
        58,
        3.75,
        label("AB"[i], "#fff", "#000") +
          `<rect x="9" y="${y + 1}" width="38" height="16" rx="1" fill="#ccc"/>`,
      ),
    )
    .join("");

/** The picture on a card's back. */
export function backBand(id: ShareId, field: string, drawn: Drawn) {
  /* The lead's has a ground of its own. */
  if (id === "lead") return leadBack(drawn.pointing);
  const ground = mix(field, INK, 0.1);
  const picture = () => {
    switch (id) {
      case "dev":
        return commitGrid();
      case "product":
        return vote(field, drawn.hands);
      case "designer":
        return designerBack();
      case "puzzle":
        return lockup(mix(field, INK, 0.17));
      case "resume":
        return resumeBack();
      case "ai":
        return sheetMusic();
      default:
        return "";
    }
  };
  return `<rect width="840" height="386" fill="${ground}"/>${picture()}`;
}
