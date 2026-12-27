/* The résumé card: the pattern of skills behind him, and the pictures on its back. */
import type { Letter } from "../../data/share";
import { INK, n, PAPER, ROUND, STOPS, stop, type Where } from "./art";
import { skills, type Skill } from "./symbols";

// ---------- behind him: a pattern of skills ----------
const ORDER: Skill[] = [
  "coding",
  "coaching",
  "ruby",
  "design",
  "analytics",
  "html",
  "speaking",
  "javascript",
  "systems",
  "rails",
  "collaborating",
  "css",
];
/* One even grid, edge to edge like wrapping paper: every other row is half a step over,
   and a row is half a step under the last, so the gaps are the same both ways. It runs
   behind the line and behind him. `letters` is where the words are, x from and to and y
   from and to. A symbol that would touch one is left out whole, and because the grid is
   the same on both sides, so is what's left out. */
const GRID: Record<
  Where,
  {
    middle: number;
    step: number;
    top: number;
    rows: number;
    size: number;
    air: number;
    letters: number[][];
  }
> = {
  card: {
    middle: 500,
    step: 1000 / 7,
    top: 0,
    rows: 17,
    size: 54,
    air: 8,
    letters: [
      [451, 549, 96, 138],
      [196, 804, 176, 316],
      [50, 173, 610, 656],
      [827, 950, 610, 656],
    ],
  },
  link: {
    middle: 805,
    step: 100,
    top: 18,
    rows: 9,
    size: 37,
    air: 7,
    letters: [
      [50, 115, 50, 78],
      [50, 444, 112, 202],
      [49, 106, 268, 290],
      [580, 632, 268, 290],
    ],
  },
};
/** A: the twelve in turn. B: the same grid, mirrored, so each has its twin across from it. */
export function pattern(where: Where, which: Letter, color: string, uid = "") {
  const { middle, step, top, rows, size, air, letters } = GRID[where];
  const r = size / 2 + air;
  const clear = (x: number, y: number) =>
    letters.every(
      ([x0, x1, y0, y1]) =>
        x + r < x0 || x - r > x1 || y + r < y0 || y - r > y1,
    );
  let uses = "";
  for (let row = 0; row < rows; row++) {
    /* Half steps from the middle. */
    for (let k = -20 + (row % 2); k <= 20; k += 2) {
      const [x, y] = [middle + (k * step) / 2, top + (row * step) / 2];
      if (x < -r || x > 1000 + r || !clear(x, y)) continue;
      const at = which === "B" ? Math.abs(k) : k + 24;
      const kind = ((at - (row % 2)) / 2 + row * 5) % ORDER.length;
      uses += `<use href="#k${kind}${uid}" x="${n(x - size / 2)}" y="${n(y - size / 2)}"/>`;
    }
  }
  const kinds = ORDER.map(
    (skill, i) =>
      `<path id="k${i}${uid}" transform="scale(${+(size / 24).toFixed(3)})" d="${skills[skill]}"/>`,
  ).join("");
  return `<defs>${kinds}</defs><g ${ROUND} stroke="${color}" stroke-width="1.700">${uses}</g>`;
}

// ---------- the back ----------
const inked = (inner: string, width = 5) =>
  `<g ${ROUND} stroke="${INK}" stroke-width="${width}">${inner}</g>`;

/** A: the pattern up close, a skill on each square of a quilt. */
function quilt() {
  const colors = [
    "#a9c6ee",
    "#f4cf5b",
    "#62b88f",
    "#f1e7d0",
    "#f4a6a0",
    "#cc8f58",
    PAPER,
  ];
  const [w, h, size] = [140, 386 / 3, 82];
  let tiles = "";
  let marks = "";
  for (let row = 0; row < 3; row++) {
    for (let k = 0; k < 7; k++) {
      const x = (k - (row % 2) / 2) * w;
      const color = colors[(k + row * 3) % colors.length];
      tiles += `<path fill="${color}" d="M${n(x)} ${n(row * h)}h${w}v${n(h)}h${-w}z"/>`;
      /* The half squares at the ends of the middle row are plain. */
      if (x < 0 || x + w > 840) continue;
      const skill = skills[ORDER[(k + row * 5) % ORDER.length]];
      marks += `<path transform="translate(${n(x + (w - size) / 2)} ${n(row * h + (h - size) / 2)}) scale(${+(size / 24).toFixed(3)})" d="${skill}"/>`;
    }
  }
  /* Between the squares only, so no line runs along the card's edge. */
  const seams = [0, 1, 2]
    .map((row) =>
      Array.from({ length: 6 }, (_, k) => (k + 1 - (row % 2) / 2) * w)
        .filter((x) => x < 840)
        .map((x) => `M${n(x)} ${n(row * h)}v${n(h)}`)
        .join(""),
    )
    .join("");
  return (
    tiles +
    inked(`<path d="${seams}M-9 ${n(h)}H849M-9 ${n(2 * h)}H849"/>`) +
    `<g ${ROUND} stroke="${INK}" stroke-width="1.460">${marks}</g>`
  );
}

/** B: nine bands in the colors of the nine stops, the oldest in the corner. */
function rings() {
  const [x, y, first, wide] = [-30, 416, 118, 100];
  return inked(
    STOPS.map((_, i) => STOPS.length - 1 - i)
      .map(
        (i) =>
          `<circle cx="${x}" cy="${y}" r="${first + i * wide}" fill="${STOPS[i]}"/>`,
      )
      .join(""),
  );
}

/** C: the page itself, the stops down its margin, now at the top. */
function sheet() {
  const [x, top, w] = [150, 30, 540];
  const bar = (
    x0: number,
    y: number,
    long: number,
    thick: number,
    faint?: true,
  ) =>
    `<path stroke-width="${thick}"${faint ? ' stroke-opacity=".28"' : ""} d="M${x0} ${y}h${long}"/>`;
  const entries = [
    [210, 330, 250],
    [170, 350, 290],
    [230, 300, 340],
  ];
  return inked(
    `<rect x="${x}" y="${top}" width="${w}" height="460" rx="16" fill="${PAPER}"/>` +
      bar(x + 44, top + 44, 220, 17) +
      bar(x + 394, top + 44, 100, 8, true) +
      `<path stroke-width="4" d="M${x + 66} ${top + 106}V400"/>` +
      entries
        .map(([title, one, two], i) => {
          const y = top + 106 + i * 98;
          return (
            stop(8 - i, x + 66, y, 44, 4.5) +
            bar(x + 124, y, title, 12) +
            bar(x + 124, y + 28, one, 8, true) +
            (i < 2 ? bar(x + 124, y + 52, two, 8, true) : "")
          );
        })
        .join(""),
  );
}

export const resumeBack = (which: Letter) =>
  ({ A: quilt, B: rings, C: sheet })[which]();
