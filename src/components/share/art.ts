/* What is drawn on a share card besides John: the agents he conducts, the wallpaper two
   cards carry, the résumé's line, and the one picture on each back. All of it is SVG made
   when the site is built. Every shape and color is one the site already draws, and the
   comments say where. */
import { outlines } from "../sections/hood/math/shapes";
import type { ShareId } from "../../data/share";

export const INK = "#1c1814";
export const PAPER = "#fffdf8";

const n = (value: number) => String(+value.toFixed(1));
const at = (x: number, y: number, scale: number, inner: string) =>
  `<g transform="translate(${n(x)} ${n(y)}) scale(${+scale.toFixed(3)})">${inner}</g>`;

/** A color part of the way to another. */
export function mix(from: string, to: string, part: number) {
  const rgb = (hex: string) =>
    [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const [a, b] = [rgb(from), rgb(to)];
  return `#${a
    .map((v, i) =>
      Math.round(v + (b[i] - v) * part)
        .toString(16)
        .padStart(2, "0"),
    )
    .join("")}`;
}

// ---------- the agents ----------
/* Three, for the three John works with. One ink for all: a 2.5 line with round joins,
   flat fills, and eyes as short upright strokes. Each is drawn here by hand from the
   public character or mark. None is a copied file. */

/* Clawd, Claude Code's creature: a block of a body, taller than its legs, an arm each
   side, and four legs. The color and the line are the ones of the Claude block in the
   site's orchestra (sections/ai/Agent.astro). */
const CLAWD =
  "M13 8h40v12h7v9h-7v24h-5v-9h-4v9h-5v-9H27v9h-5v-9h-4v9h-5V29H6v-9h7z";
const clawd = () =>
  `<path fill="#d98a68" d="${CLAWD}"/><path stroke-width="3.200" d="M26 17.500v7M40 17.500v7"/>`;

/* OpenAI has no character, so its agent's head is the knot, built the way the mark is:
   six strands, each a round lobe that runs into a straight outer line, turns a corner,
   and runs along one side of the six-sided hole in the middle. Its eyes are in the hole. */
function knot(cx: number, cy: number, k: number) {
  const [lobeX, lobeY, r] = [1.26, 5.93, 5.27];
  const six = [0, 1, 2, 3, 4, 5];
  const point = (x: number, y: number, i: number) => {
    const a = (i * Math.PI) / 3;
    const [c, s] = [Math.cos(a), Math.sin(a)];
    return [cx + k * (x * c - y * s), cy + k * (x * s + y * c)].map(n);
  };
  const turn = (141 * Math.PI) / 180;
  const end = [lobeX + r * Math.cos(turn), lobeY + r * Math.sin(turn)];
  const strand = (i: number) =>
    `M${point(end[0], end[1], i).join(" ")}A${n(r * k)} ${n(r * k)} 0 0 0 ${point(6.53, 5.93, i).join(" ")}L${point(6.53, 0.41, i).join(" ")}L${point(0, -3.37, i).join(" ")}`;
  const lobes = six
    .map((i) => {
      const [x, y] = point(lobeX, lobeY, i);
      return `<circle cx="${x}" cy="${y}" r="${n(r * k)}"/>`;
    })
    .join("");
  return `<g stroke="none" fill="${PAPER}">${lobes}<circle cx="${cx}" cy="${cy}" r="${n(7 * k)}"/></g><path stroke-width="${n(1.55 * k)}" d="${six.map(strand).join("")}"/>`;
}
const openai = () =>
  `<path fill="${PAPER}" d="M23.500 42H30v12h-6.500zM36 42h6.500v12H36z"/>${knot(33, 25, 1.9)}<path stroke-width="1.800" d="M31.100 23.200v3.600M34.900 23.200v3.600"/>`;

/* Gemini has no character either. Its agent's body is the four-point spark, in the four
   colors its mark carries: red above, blue to the right, green below, yellow to the left.
   It has no feet: it floats. */
const SPARK =
  "M33 6C34.500 20 41 27.500 57 30C41 32.500 34.500 40 33 54C31.500 40 25 32.500 9 30C25 27.500 31.500 20 33 6Z";
const gemini = (uid: string) =>
  `<clipPath id="spark${uid}"><path d="${SPARK}"/></clipPath><path fill="#4285f4" d="${SPARK}"/><g clip-path="url(#spark${uid})" stroke="none"><circle cx="33" cy="6" r="16" fill="#ea4335"/><circle cx="9" cy="30" r="15" fill="#fbbc04"/><circle cx="33" cy="54" r="15" fill="#34a853"/></g><path d="${SPARK}"/><path stroke="${PAPER}" stroke-width="2.600" d="M29.800 26.500v6M36.200 26.500v6"/>`;

/* Each one's drawing, and how far down its 66 by 64 box its feet are, so all three stand
   on one line. */
const AGENTS = {
  clawd: { draw: clawd, foot: 0.828 },
  openai: { draw: openai, foot: 0.863 },
  gemini: { draw: gemini, foot: 0.863 },
} as const;
type AgentKey = keyof typeof AGENTS;
/** Where one stands: its middle, the line its feet are on, and how wide it is. */
export type Standing = readonly [
  key: AgentKey,
  x: number,
  y: number,
  w: number,
];

/** The agents in a row, in the units of the drawing they are in. */
export const agents = (row: readonly Standing[], uid = "") =>
  row
    .map(([key, x, y, w]) => {
      const h = (w * 64) / 66;
      return `<svg x="${n(x - w / 2)}" y="${n(y - h * AGENTS[key].foot)}" width="${w}" height="${n(h)}" viewBox="0 0 66 64" overflow="visible" fill="none" stroke="${INK}" stroke-width="2.500" stroke-linecap="round" stroke-linejoin="round">${AGENTS[key].draw(uid)}</svg>`;
    })
    .join("");

/** The staff they stand on: five lines from x0 to x1, the first at `top`. */
export const staff = (top: number, gap: number, x0: number, x1: number) =>
  `<path fill="none" stroke="${INK}" stroke-opacity=".28" stroke-width="3" d="${[0, 1, 2, 3, 4].map((i) => `M${x0} ${top + i * gap}H${x1}`).join("")}"/>`;

// ---------- unfurl ----------
/* The board in the site's own drawing (drawings/puzzle/board.webp), node for node: R is
   the circle, B the diamond, Y the octagon, then which way its arrow points, in quarter
   turns from up. */
const BOARD = ["Y0 Y1 Y2 R2", "Y0 B3 Y0 Y3", "B3 Y1 B1 R2", "Y3 R2 Y3 B1"].map(
  (row) => row.split(" "),
);
const NODES: Record<string, [shape: number, fill: string, on: string]> = {
  R: [0, "#c82f41", "#ffffff"],
  B: [1, "#30527d", "#ffffff"],
  Y: [2, "#e8bd1c", "#231b14"],
};
/** The board, `size` across. */
export function board(x: number, y: number, size: number) {
  const cell = size / (4 + 3 * 0.28);
  const gap = cell * 0.28;
  return BOARD.map((row, r) =>
    row
      .map((code, c) => {
        const [shape, fill, on] = NODES[code[0]];
        return `<g transform="translate(${n(x + c * (cell + gap))} ${n(y + r * (cell + gap))}) scale(${(cell / 100).toFixed(4)})"><path fill="${fill}" d="${outlines[shape]}"/><path transform="translate(50 50) rotate(${+code[1] * 90}) scale(3.140)" fill="none" stroke="${on}" stroke-width="1.750" stroke-linecap="round" stroke-linejoin="round" d="M0 5V-5M-4 -1.200L0 -5 4 -1.200"/></g>`;
      })
      .join(""),
  ).join("");
}
/* The seal, 48 across: four discs in a ring, each with its arrow cut out. */
const SEAL = [
  [15, 11],
  [37, 15],
  [33, 37],
  [11, 33],
];
const seal = (color: string, gap: string) =>
  SEAL.map(
    ([x, y], i) =>
      `<g transform="translate(${x} ${y}) rotate(${i * 90})"><circle r="10" fill="${color}"/><path d="M-5 0H5M1.200 -4L5 0 1.200 4" fill="none" stroke="${gap}" stroke-width="2.800" stroke-linecap="round" stroke-linejoin="round"/></g>`,
  ).join("");

// ---------- wallpaper ----------
const BEAN = (gap: string) =>
  `<ellipse rx="21" ry="13.500"/><path d="M-20 1.500C-9 -5.500 -3 5.500 0 0S9 -5.500 20 -1.500" fill="none" stroke="${gap}" stroke-width="3.400" stroke-linecap="round"/>`;
/** The same numbers every build, so the beans never move. */
function sequence(seed: number) {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
}

/** Wallpaper for the coffee and puzzle cards: one piece repeated across a box `w` by `h`,
    every other row half a step over, in one flat `color` with `gap` showing through its
    creases. It runs off the edges and is the same strength everywhere. Coffee is beans,
    each at its own angle. Puzzle is unfurl's four-arrow seal. */
export function wallpaper(
  id: "coffee" | "puzzle",
  box: { w: number; h: number; top?: number },
  color: string,
  gap: string,
  uid: string,
) {
  const { w, h } = box;
  const grid = (stepX: number, stepY: number, top: number) => {
    const spots: [number, number][] = [];
    const each = Math.ceil(w / stepX / 2) + 1;
    for (let row = 0, y = top; y < h + stepY; row++, y += stepY) {
      const over = row % 2 ? stepX / 2 : 0;
      for (let k = -each; k <= each; k++) {
        spots.push([w / 2 + k * stepX + over, y]);
      }
    }
    return spots;
  };
  if (id === "coffee") {
    const next = sequence(11);
    const beans = grid(116, 100, 22)
      .map(
        ([x, y]) =>
          `<use href="#bean${uid}" transform="translate(${n(x + (next() - 0.5) * 18)} ${n(y + (next() - 0.5) * 18)}) rotate(${Math.round(next() * 180)})"/>`,
      )
      .join("");
    return `<defs><g id="bean${uid}" transform="scale(1.450)">${BEAN(gap)}</g></defs><g fill="${color}">${beans}</g>`;
  }
  const seals = grid(164, 142, box.top ?? 40)
    .map(
      ([x, y]) => `<use href="#seal${uid}" x="${n(x - 36)}" y="${n(y - 36)}"/>`,
    )
    .join("");
  return `<defs><g id="seal${uid}" transform="scale(1.500)">${seal(color, gap)}</g></defs>${seals}`;
}

// ---------- the résumé's line ----------
/* Nine stops, oldest first, in the color the résumé gives each (data/resume.ts). */
const STOPS = [
  "#9e1b34",
  "#62b88f",
  "#cc8f58",
  "#f1e7d0",
  "#f4cf5b",
  "#1ed760",
  "#f4a6a0",
  "#a9c6ee",
  "#62b88f",
];
const quietStop = (x: number, y: number, last: boolean, k = 1) =>
  last
    ? `<circle cx="${n(x)}" cy="${n(y)}" r="${n(13 * k)}" fill="${INK}"/>`
    : `<circle cx="${n(x)}" cy="${n(y)}" r="${n(9 * k)}" fill="${PAPER}" stroke="${INK}" stroke-width="3.500"/>`;
/** The line over his head, as part of a circle: small paper stops, and the last one ink. */
export function arcLine(
  cx: number,
  cy: number,
  r: number,
  from: number,
  to: number,
  k = 1,
) {
  const point = (degrees: number) => [
    cx + r * Math.cos((degrees * Math.PI) / 180),
    cy + r * Math.sin((degrees * Math.PI) / 180),
  ];
  const [x0, y0] = point(from);
  const [x1, y1] = point(to);
  const stops = STOPS.map((_, i) => {
    const [x, y] = point(from + ((to - from) * i) / 8);
    return quietStop(x, y, i === 8, k);
  }).join("");
  return `<path d="M${n(x0)} ${n(y0)}A${r} ${r} 0 0 1 ${n(x1)} ${n(y1)}" fill="none" stroke="${INK}" stroke-width="3.500"/>${stops}`;
}
/** The same line laid flat, for the link picture. */
export const flatLine = (x0: number, x1: number, y: number) =>
  `<path d="M${x0} ${y}H${x1}" fill="none" stroke="${INK}" stroke-width="3.500"/>${STOPS.map((_, i) => quietStop(x0 + ((x1 - x0) * i) / 8, y, i === 8)).join("")}`;

// ---------- coffee: the shelf ----------
/* The four brewers, left to right, as the first screen's coffee scene stands them: how
   wide each drawing is for its height, and its width in centimeters. */
export const BREWERS = [
  ["press", 0.8438, 12.6],
  ["v60", 1.1518, 14],
  ["kalita", 1.2663, 14.4],
  ["aeropress", 0.7198, 9.6],
] as const;
export type BrewerKey = (typeof BREWERS)[number][0];
/** The addresses of the drawings a shelf needs. */
export type ShelfPictures = Record<BrewerKey | "shelf", string>;

/** A shelf `w` wide with the brewers on it. `where` is where each one stands, in percent
    of the room it has. */
export function shelf(
  x: number,
  y: number,
  w: number,
  pictures: ShelfPictures,
  scale: number,
  where: readonly number[],
) {
  const plank = w / 13.2545;
  const cm = (w / 100) * 1.375 * scale;
  const brewers = BREWERS.map(([key, ratio, width], i) => {
    const bw = width * cm;
    const bh = bw / ratio;
    const left = x + (where[i] / 100) * (w - bw);
    return `<image href="${pictures[key]}" x="${n(left)}" y="${n(y - bh + plank * 0.12)}" width="${n(bw)}" height="${n(bh)}"/>`;
  }).join("");
  return `${brewers}<image href="${pictures.shelf}" x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(plank)}" preserveAspectRatio="none"/><rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(plank)}" fill="none" stroke="${INK}" stroke-width="3"/>`;
}

// ---------- the picture on a back ----------
/* Every back has one picture, the same size, in the same place: a panel 840 by 340. */

/* The first screen's commit graph (title/scenes/Dev.astro): one digit a square, for how
   dark it is. */
const COMMITS =
  "322301223322222232324233223443344412212110111112213412344323443221111012231113412";
/** His commits: fifteen weeks of squares, five shades. */
function commitGrid() {
  const [cell, side] = [51, 39];
  const shades: string[][] = [[], [], [], [], []];
  const x0 = (840 - 14 * cell - side) / 2;
  const y0 = (340 - 4 * cell - side) / 2;
  for (let week = 0; week < 15; week++) {
    for (let day = 0; day < 5; day++) {
      shades[+COMMITS[(week * 9 + day) % 81]].push(
        `M${n(x0 + week * cell + 8)} ${n(y0 + day * cell + 8)}h${side - 16}v${side - 16}h-${side - 16}z`,
      );
    }
  }
  return `<g fill="#1d3a63" stroke="#1d3a63" stroke-width="16" stroke-linejoin="round">${shades.map((squares, i) => `<path opacity="${[0.14, 0.3, 0.48, 0.7, 0.94][i]}" d="${squares.join("")}"/>`).join("")}</g>`;
}

/* The four people he leads, as the lead scene draws them (title/scenes/TeamAvatar.astro
   and Lead.astro): a shirt, some hair, and no face. */
const TEAM = [
  {
    field: "#8db0e0",
    shirt: "#c82f41",
    back: "",
    hair: `<path fill="#e8bd1c" d="M14.500 18c-.5-8 4-11.500 9.500-11.500S34 10 33.500 18z"/><path fill="#e8bd1c" d="M13.500 15.500h21v5h-21z"/>`,
  },
  {
    field: "#f4cf5b",
    shirt: "#30527d",
    back: `<path fill="#1c1814" d="M24 5c-3-1.500-6 0-7 2-3 0-5 2.500-4.500 5-2.500 1.500-3 5-1 7-1 3 .5 6 3 6.500h19c2.500-.5 4-3.500 3-6.500 2-2 1.500-5.500-1-7C36 9.500 34 7 31 7c-1-2-4-3.500-7-2z"/>`,
    hair: `<path fill="#1c1814" d="M15.500 20c0-3 1.500-5 3.500-5 1-2 3.500-2 5-.5 1.500-1.500 4-1.500 5 .5 2 0 3.500 2 3.500 5l1.500-6-4-5h-12l-4 5z"/>`,
  },
  {
    field: "#f4a6a0",
    shirt: "#fffdf8",
    back: "",
    hair: `<path fill="#1c1814" d="M15.500 20c-1.500-8 3-12.500 9-12.500 6.500 0 9.500 5 8 12.500-1-3-3-5-5-5.500-4 1.500-9 1.500-12 5.500z"/><path fill="none" stroke-width="2.400" d="M13.500 21C12 9 17 4.500 24 4.500S36 9 34.500 21"/><rect fill="#62b88f" x="11" y="19" width="5" height="9" rx="2.200"/><rect fill="#62b88f" x="32" y="19" width="5" height="9" rx="2.200"/>`,
  },
  {
    field: "#62b88f",
    shirt: "#231b14",
    back: `<circle fill="#1c1814" cx="24" cy="6.500" r="4.500"/>`,
    hair: `<path fill="#1c1814" d="M15.300 23C13.500 13 18 9.500 24 9.500S34.500 13 32.700 23c-.5-4-2.500-7-8.700-8.500-6.200 1.500-8.200 4.500-8.700 8.500z"/>`,
  },
];
/** The team on a call: four tiles, each the color the site gives that teammate. */
function teamCall() {
  const [w, h, gap] = [196, 140, 16];
  const x0 = (840 - 2 * w - gap) / 2;
  return TEAM.map((mate, i) => {
    const x = x0 + (i % 2) * (w + gap);
    const y = 22 + Math.floor(i / 2) * (h + gap);
    const tile = `x="${x}" y="${y}" width="${w}" height="${h}"`;
    return `<rect ${tile} rx="14" fill="${mate.field}"/><svg ${tile} viewBox="-8.200 2 64.400 46" stroke="${INK}" stroke-width="1.600" stroke-linecap="round" stroke-linejoin="round" fill="none">${mate.back}<path fill="${mate.shirt}" d="M6 50c0-9 6-13.500 13-14.500h10c7 1 13 5.500 13 14.500z"/><path fill="${PAPER}" d="M20 29v7c1 3 7 3 8 0v-7"/><ellipse cx="24" cy="22" rx="8.500" ry="10" fill="${PAPER}"/>${mate.hair}</svg><rect ${tile} rx="14" fill="none" stroke="${INK}" stroke-width="3"/>`;
  }).join("");
}

/** One page of the product scene's A and B, 56 by 64, with its letter under it. */
function page(kind: "A" | "B") {
  const lines = (y: number, count: number) =>
    Array.from(
      { length: count },
      (_, i) =>
        `<path d="M9 ${y + 1 + i * 5}h${i === count - 1 ? 22.8 : 38}"/>`,
    ).join("");
  const picture = (y: number) =>
    `<rect x="9" y="${y}" width="38" height="18" rx="2" fill="#f4cf5b" stroke="${INK}"/>`;
  const body =
    kind === "A"
      ? `<g stroke="${INK}" stroke-width="2" fill="none">${lines(10, 4)}</g>${picture(34)}`
      : `<path stroke="${INK}" stroke-width="2.400" d="M9 11h20"/>${picture(17)}<g stroke="${INK}" stroke-width="2" fill="none">${lines(41, 3)}</g>`;
  return `<rect x=".750" y=".750" width="54.500" height="62.500" rx="9" fill="${PAPER}" stroke="${INK}" stroke-width="1.500"/>${body}<text x="28" y="86.800" text-anchor="middle" font-family="Hanken Grotesk,system-ui,sans-serif" font-weight="650" font-size="21" fill="${INK}">${kind}</text>`;
}

/** The designer scene's form, 150 by 196, already filled in. */
function form() {
  const field = (y: number, w: number) =>
    `<path stroke="${INK}" stroke-width="3" stroke-opacity=".55" stroke-linecap="round" d="M15 ${y}h${w * 0.5}"/><rect x="14" y="${y + 7}" width="122" height="23" rx="4" fill="${PAPER}" stroke="${INK}" stroke-width="1.500"/><path stroke="${INK}" stroke-width="3" stroke-linecap="round" d="M22 ${y + 18.5}h${w}"/><path transform="translate(124 ${y + 18.5})" fill="none" stroke="#0c4532" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M-4.600 .4L-1.400 3.600 4.800 -3.400"/>`;
  const steps = [0, 1, 2, 3, 4]
    .map(
      (i) =>
        `<rect x="${n(14 + i * 25.4)}" y="14" width="20.400" height="3.500" rx="1.750" fill="${INK}"${i ? ' fill-opacity=".28"' : ""}/>`,
    )
    .join("");
  return `<rect x=".750" y=".750" width="148.500" height="194.500" rx="12" fill="${PAPER}" stroke="${INK}" stroke-width="1.500"/>${steps}${field(32, 50)}${field(73, 62)}${field(114, 44)}<rect x="14" y="160" width="122" height="24" rx="8" fill="${INK}"/>`;
}

/** The résumé's line with its stops in color, 2013 to now. */
function stopsLine() {
  const [y, x0, x1] = [214, 78, 762];
  const text = `font-family="Hanken Grotesk,system-ui,sans-serif" font-weight="650" font-size="56" fill="${INK}"`;
  const stops = STOPS.map((color, i) => {
    const x = n(x0 + ((x1 - x0) * i) / 8);
    return i === 8
      ? `<circle cx="${x}" cy="${y}" r="25.600" fill="${color}" stroke="${INK}" stroke-width="5"/><circle cx="${x}" cy="${y}" r="8" fill="${INK}"/>`
      : `<circle cx="${x}" cy="${y}" r="19" fill="${color}" stroke="${INK}" stroke-width="4"/>`;
  }).join("");
  return `<path d="M${x0} ${y}H${x1}" fill="none" stroke="${INK}" stroke-width="4"/>${stops}<text x="${x0 - 22}" y="146" ${text}>2013</text><text x="${x1 + 28}" y="146" text-anchor="end" ${text}>Now</text>`;
}

/** The four brewers on their shelf, the same space between each. */
function brewShelf(pictures: ShelfPictures) {
  const [x, w, y, scale, pad] = [30, 780, 262, 1.231, 34];
  const cm = (w / 100) * 1.375 * scale;
  const widths = BREWERS.map(([, , width]) => width * cm);
  const gap = (w - 2 * pad - widths.reduce((a, v) => a + v, 0)) / 3;
  let left = pad;
  const where = widths.map((width) => {
    const here = (left / (w - width)) * 100;
    left += width + gap;
    return here;
  });
  return shelf(x, y, w, pictures, scale, where);
}

/** A sheet of music: two staves and a short tune in quiet ink. */
function sheetMusic() {
  const gap = 19;
  const staves = [62, 208];
  // Step 0 is the bottom line of a staff.
  const lineY = (s: number, step: number) =>
    staves[s] + 4 * gap - (step * gap) / 2;
  let lines = "";
  for (const top of staves) {
    for (let i = 0; i < 5; i++) lines += `M40 ${top + i * gap}H800`;
    lines += `M40 ${top}V${top + 4 * gap}M800 ${top}V${top + 4 * gap}M450 ${top}V${top + 4 * gap}`;
  }
  /* Which staff, where along it, how high, and how long: a quarter, an eighth, or a half. */
  const tune: [number, number, number, "q" | "e" | "h"][] = [
    [0, 96, 2, "q"],
    [0, 172, 4, "q"],
    [0, 248, 5, "e"],
    [0, 302, 4, "e"],
    [0, 378, 2, "h"],
    [0, 500, 3, "q"],
    [0, 576, 5, "e"],
    [0, 630, 6, "e"],
    [0, 706, 4, "h"],
    [1, 96, 4, "e"],
    [1, 150, 5, "e"],
    [1, 226, 6, "q"],
    [1, 302, 4, "q"],
    [1, 378, 2, "h"],
    [1, 500, 1, "e"],
    [1, 554, 2, "e"],
    [1, 630, 4, "q"],
    [1, 706, 2, "h"],
  ];
  let notes = "";
  let beam: [number, number] | null = null;
  for (const [s, x, step, kind] of tune) {
    const y = lineY(s, step);
    const top = y - 62;
    const head =
      kind === "h" ? ` fill="none" stroke-width="4"` : ` stroke="none"`;
    notes += `<ellipse cx="${x}" cy="${y}" rx="11" ry="8" transform="rotate(-22 ${x} ${y})"${head}/><path d="M${x + 10} ${y - 3}V${top}" stroke-width="4" fill="none"/>`;
    if (kind !== "e") continue;
    if (beam) {
      notes += `<path stroke="none" d="M${beam[0] + 8} ${beam[1] - 2}L${x + 12} ${top - 2}v10L${beam[0] + 8} ${beam[1] + 8}z"/>`;
      beam = null;
    } else beam = [x, top];
  }
  return `<path d="${lines}" fill="none" stroke="${INK}" stroke-opacity=".3" stroke-width="3"/><g fill="${INK}" stroke="${INK}" opacity=".62" stroke-linecap="round">${notes}</g>`;
}

/** The inside of the picture on a card's back, in a box 840 by 340. */
export function backPicture(id: ShareId, pictures?: ShelfPictures) {
  switch (id) {
    case "dev":
      return commitGrid();
    case "lead":
      return teamCall();
    case "product":
      return at(215, 17, 3.4, page("A")) + at(435, 17, 3.4, page("B"));
    case "designer":
      return at(302, 14, 1.59, form());
    case "puzzle":
      return board(272, 22, 296);
    case "coffee":
      return pictures ? brewShelf(pictures) : "";
    case "resume":
      return stopsLine();
    case "ai":
      return sheetMusic();
  }
}

// ---------- the code ----------
/* The Quatrefoil Studio mark, as on the lid of the laptop in the dev scene. */
export const QUATREFOIL =
  "M33.742 14.258A10 10 0 1 1 33.742 33.742A10 10 0 1 1 14.258 33.742A10 10 0 1 1 14.258 14.258A10 10 0 1 1 33.742 14.258Z";
