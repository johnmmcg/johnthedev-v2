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
/* Three, for the three John works with: Claude, OpenAI, and Gemini. Each is its company's
   own mark, in a box 24 across. The outlines are the ones Simple Icons traces from the
   official marks (simpleicons.org: Claude, OpenAI, Google Gemini). */
const CLAUDE =
  "m4.7144 15.9555 4.7174-2.6471.079-.2307-.079-.1275h-.2307l-.7893-.0486-2.6956-.0729-2.3375-.0971-2.2646-.1214-.5707-.1215-.5343-.7042.0546-.3522.4797-.3218.686.0608 1.5179.1032 2.2767.1578 1.6514.0972 2.4468.255h.3886l.0546-.1579-.1336-.0971-.1032-.0972L6.973 9.8356l-2.55-1.6879-1.3356-.9714-.7225-.4918-.3643-.4614-.1578-1.0078.6557-.7225.8803.0607.2246.0607.8925.686 1.9064 1.4754 2.4893 1.8336.3643.3035.1457-.1032.0182-.0728-.164-.2733-1.3539-2.4467-1.445-2.4893-.6435-1.032-.17-.6194c-.0607-.255-.1032-.4674-.1032-.7285L6.287.1335 6.6997 0l.9957.1336.419.3642.6192 1.4147 1.0018 2.2282 1.5543 3.0296.4553.8985.2429.8318.091.255h.1579v-.1457l.1275-1.706.2368-2.0947.2307-2.6957.0789-.7589.3764-.9107.7468-.4918.5828.2793.4797.686-.0668.4433-.2853 1.8517-.5586 2.9021-.3643 1.9429h.2125l.2429-.2429.9835-1.3053 1.6514-2.0643.7286-.8196.85-.9046.5464-.4311h1.0321l.759 1.1293-.34 1.1657-1.0625 1.3478-.8804 1.1414-1.2628 1.7-.7893 1.36.0729.1093.1882-.0183 2.8535-.607 1.5421-.2794 1.8396-.3157.8318.3886.091.3946-.3278.8075-1.967.4857-2.3072.4614-3.4364.8136-.0425.0304.0486.0607 1.5482.1457.6618.0364h1.621l3.0175.2247.7892.522.4736.6376-.079.4857-1.2142.6193-1.6393-.3886-3.825-.9107-1.3113-.3279h-.1822v.1093l1.0929 1.0686 2.0035 1.8092 2.5075 2.3314.1275.5768-.3218.4554-.34-.0486-2.2039-1.6575-.85-.7468-1.9246-1.621h-.1275v.17l.4432.6496 2.3436 3.5214.1214 1.0807-.17.3521-.6071.2125-.6679-.1214-1.3721-1.9246L14.38 17.959l-1.1414-1.9428-.1397.079-.674 7.2552-.3156.3703-.7286.2793-.6071-.4614-.3218-.7468.3218-1.4753.3886-1.9246.3157-1.53.2853-1.9004.17-.6314-.0121-.0425-.1397.0182-1.4328 1.9672-2.1796 2.9446-1.7243 1.8456-.4128.164-.7164-.3704.0667-.6618.4008-.5889 2.386-3.0357 1.4389-1.882.929-1.0868-.0062-.1579h-.0546l-6.3385 4.1164-1.1293.1457-.4857-.4554.0608-.7467.2307-.2429 1.9064-1.3114Z";
const OPENAI =
  "M22.2819 9.8211a5.9847 5.9847 0 0 0-.5157-4.9108 6.0462 6.0462 0 0 0-6.5098-2.9A6.0651 6.0651 0 0 0 4.9807 4.1818a5.9847 5.9847 0 0 0-3.9977 2.9 6.0462 6.0462 0 0 0 .7427 7.0966 5.98 5.98 0 0 0 .511 4.9107 6.051 6.051 0 0 0 6.5146 2.9001A5.9847 5.9847 0 0 0 13.2599 24a6.0557 6.0557 0 0 0 5.7718-4.2058 5.9894 5.9894 0 0 0 3.9977-2.9001 6.0557 6.0557 0 0 0-.7475-7.0729zm-9.022 12.6081a4.4755 4.4755 0 0 1-2.8764-1.0408l.1419-.0804 4.7783-2.7582a.7948.7948 0 0 0 .3927-.6813v-6.7369l2.02 1.1686a.071.071 0 0 1 .038.052v5.5826a4.504 4.504 0 0 1-4.4945 4.4944zm-9.6607-4.1254a4.4708 4.4708 0 0 1-.5346-3.0137l.142.0852 4.783 2.7582a.7712.7712 0 0 0 .7806 0l5.8428-3.3685v2.3324a.0804.0804 0 0 1-.0332.0615L9.74 19.9502a4.4992 4.4992 0 0 1-6.1408-1.6464zM2.3408 7.8956a4.485 4.485 0 0 1 2.3655-1.9728V11.6a.7664.7664 0 0 0 .3879.6765l5.8144 3.3543-2.0201 1.1685a.0757.0757 0 0 1-.071 0l-4.8303-2.7865A4.504 4.504 0 0 1 2.3408 7.872zm16.5963 3.8558L13.1038 8.364 15.1192 7.2a.0757.0757 0 0 1 .071 0l4.8303 2.7913a4.4944 4.4944 0 0 1-.6765 8.1042v-5.6772a.79.79 0 0 0-.407-.667zm2.0107-3.0231l-.142-.0852-4.7735-2.7818a.7759.7759 0 0 0-.7854 0L9.409 9.2297V6.8974a.0662.0662 0 0 1 .0284-.0615l4.8303-2.7866a4.4992 4.4992 0 0 1 6.6802 4.66zM8.3065 12.863l-2.02-1.1638a.0804.0804 0 0 1-.038-.0567V6.0742a4.4992 4.4992 0 0 1 7.3757-3.4537l-.142.0805L8.704 5.459a.7948.7948 0 0 0-.3927.6813zm1.0976-2.3654l2.602-1.4998 2.6069 1.4998v2.9994l-2.5974 1.4997-2.6067-1.4997Z";
/* The outside edge of OpenAI's mark alone, to put paper behind it. */
const OPENAI_EDGE =
  "M22.2819 9.8211a5.9847 5.9847 0 0 0-.5157-4.9108 6.0462 6.0462 0 0 0-6.5098-2.9A6.0651 6.0651 0 0 0 4.9807 4.1818a5.9847 5.9847 0 0 0-3.9977 2.9 6.0462 6.0462 0 0 0 .7427 7.0966 5.98 5.98 0 0 0 .511 4.9107 6.051 6.051 0 0 0 6.5146 2.9001A5.9847 5.9847 0 0 0 13.2599 24a6.0557 6.0557 0 0 0 5.7718-4.2058 5.9894 5.9894 0 0 0 3.9977-2.9001 6.0557 6.0557 0 0 0-.7475-7.0729z";
const GEMINI =
  "M11.04 19.32Q12 21.51 12 24q0-2.49.93-4.68.96-2.19 2.58-3.81t3.81-2.55Q21.51 12 24 12q-2.49 0-4.68-.93a12.3 12.3 0 0 1-3.81-2.58 12.3 12.3 0 0 1-2.58-3.81Q12 2.49 12 0q0 2.49-.96 4.68-.93 2.19-2.55 3.81a12.3 12.3 0 0 1-3.81 2.58Q2.49 12 0 12q2.49 0 4.68.96 2.19.93 3.81 2.55t2.55 3.81";
/* Claude's orange is Anthropic's. Gemini's four are Google's blue, red, yellow, and
   green, placed as its mark places them: red above, blue to the right, green below,
   yellow to the left. */
const CLAUDE_ORANGE = "#d97757";
const GOOGLE = ["#4285f4", "#ea4335", "#fbbc04", "#34a853"];
/* A mark `size` across, its middle at x, its foot on `foot`. */
const mark = (x: number, foot: number, size: number, inner: string) =>
  at(x - size / 2, foot - size, size / 24, inner);
/* Gemini's colors, flat: a dot of each at its point, on the blue. */
const geminiFlat = (uid: string) =>
  `<clipPath id="spark${uid}"><path d="${GEMINI}"/></clipPath><path fill="${GOOGLE[0]}" stroke="none" d="${GEMINI}"/><g clip-path="url(#spark${uid})" stroke="none"><circle cx="12" r="6.800" fill="${GOOGLE[1]}"/><circle cy="12" r="6.800" fill="${GOOGLE[2]}"/><circle cx="12" cy="24" r="6.800" fill="${GOOGLE[3]}"/></g>`;

/** How the agents are drawn. "icons" is each company's mark as it draws it. "inked" is
    the same marks in John's line: an ink edge and flat color. "characters" is three small
    figures in his line, each with its mark on its shirt. */
export type AgentLook = "icons" | "inked" | "characters";
type AgentKey = "claude" | "openai" | "gemini";

/* Each mark as its company draws it, standing on the line. */
const icons: Record<AgentKey, (uid: string) => string> = {
  claude: () =>
    mark(
      33,
      55,
      50,
      `<path fill="${CLAUDE_ORANGE}" stroke="none" d="${CLAUDE}"/>`,
    ),
  openai: () =>
    mark(33, 55, 50, `<path fill="${INK}" stroke="none" d="${OPENAI}"/>`),
  /* The real mark blends its colors, so this one does too. */
  gemini: (uid) => {
    const glow = (i: number, cx: number, cy: number) =>
      `<radialGradient id="glow${i}${uid}" gradientUnits="userSpaceOnUse" cx="${cx}" cy="${cy}" r="11"><stop offset=".15" stop-color="${GOOGLE[i]}"/><stop offset="1" stop-color="${GOOGLE[i]}" stop-opacity="0"/></radialGradient>`;
    return mark(
      33,
      56,
      54,
      `<defs>${glow(1, 12, 0)}${glow(2, 0, 12)}${glow(3, 12, 24)}</defs><g stroke="none"><path fill="${GOOGLE[0]}" d="${GEMINI}"/>${[1, 2, 3].map((i) => `<path fill="url(#glow${i}${uid})" d="${GEMINI}"/>`).join("")}</g>`,
    );
  },
};

/* The same marks in John's line. The ink goes around the outside of each, so the mark
   keeps its own shape and color inside it. */
const INKED = 'stroke-linejoin="round" paint-order="stroke"';
/* How much thinner OpenAI's own line is drawn, to sit with his. */
const THINNER = 0.38;
/* A point of ink past each of Gemini's four, so its edge ends in a taper. */
const TAPERS =
  "M11.200 .4L12 -1.500 12.800 .4zM23.600 11.200L25.500 12 23.600 12.800zM12.800 23.600L12 25.500 11.200 23.600zM.4 12.800L-1.500 12 .4 11.200z";
const inked: Record<AgentKey, (uid: string) => string> = {
  claude: () =>
    mark(
      33,
      54,
      47,
      `<path fill="${CLAUDE_ORANGE}" stroke-width="1.300" ${INKED} d="${CLAUDE}"/>`,
    ),
  openai: (uid) => {
    const thin = (id: string, d: string) =>
      `<mask id="${id}${uid}" maskUnits="userSpaceOnUse" x="-1" y="-1" width="26" height="26"><path fill="#fff" stroke="#000" stroke-width="${THINNER}" d="${d}"/></mask>`;
    return mark(
      33,
      55,
      49,
      `${thin("knot", OPENAI)}${thin("edge", OPENAI_EDGE)}<path fill="${PAPER}" stroke="none" mask="url(#edge${uid})" d="${OPENAI_EDGE}"/><path fill="${INK}" stroke="none" mask="url(#knot${uid})" d="${OPENAI}"/>`,
    );
  },
  gemini: (uid) =>
    mark(
      33,
      54,
      45,
      `<path fill="${INK}" stroke-width="1.500" stroke-linejoin="bevel" d="${GEMINI}"/><path fill="${INK}" stroke="none" d="${TAPERS}"/>${geminiFlat(uid)}`,
    ),
};

/* Three small figures in his line: a round head with the eyes his drawings give small
   things, and a shirt cut off at the line the way the card cuts him off. Each wears its
   company's mark. */
const figure = (shirt: string, worn: string) =>
  `<path fill="${shirt}" d="M23.500 25.500c3.500 3.400 15.500 3.400 19 0l12.500 5.500-4 10-6.500-3v17.200h-23V38l-6.500 3-4-10z"/><circle cx="33" cy="14" r="10" fill="${PAPER}"/><path stroke-width="2.200" d="M29.600 12v4.200M36.400 12v4.200"/>${worn}`;
const characters: Record<AgentKey, (uid: string) => string> = {
  claude: () =>
    figure(
      CLAUDE_ORANGE,
      mark(33, 52, 17, `<path fill="${PAPER}" stroke="none" d="${CLAUDE}"/>`),
    ),
  openai: () =>
    figure(
      INK,
      mark(33, 52, 17, `<path fill="${PAPER}" stroke="none" d="${OPENAI}"/>`),
    ),
  gemini: (uid) => figure(PAPER, mark(33, 52.5, 18, geminiFlat(uid))),
};
const LOOKS = { icons, inked, characters };

/** Where one stands: its middle, the line its feet are on, and how wide it is. */
export type Standing = readonly [
  key: AgentKey,
  x: number,
  y: number,
  w: number,
];

/** The agents in a row, in the units of the drawing they are in. Each is drawn in a box
    66 by 64 with its feet 55 down. */
export const agents = (row: readonly Standing[], look: AgentLook, uid = "") =>
  row
    .map(([key, x, y, w]) => {
      const h = (w * 64) / 66;
      return `<svg x="${n(x - w / 2)}" y="${n(y - h * (55 / 64))}" width="${w}" height="${n(h)}" viewBox="0 0 66 64" overflow="visible" fill="none" stroke="${INK}" stroke-width="2.500" stroke-linecap="round" stroke-linejoin="round">${LOOKS[look][key](uid + key)}</svg>`;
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

// ---------- behind him ----------
/* One quiet thing behind John on each card and link picture, in the card's own color a
   shade darker. Each keeps clear of the title and of his face, and none of them moves. */
type Keep = readonly [x0: number, y0: number, x1: number, y1: number];
const outside = (keep: Keep, x: number, y: number, r: number) =>
  x + r < keep[0] || x - r > keep[2] || y + r < keep[1] || y - r > keep[3];
/* Spots across a box, a step apart. */
function spots(w: number, h: number, step: number, top: number) {
  const all: [number, number][] = [];
  const each = Math.ceil(w / step / 2) + 1;
  for (let y = top; y < h + step; y += step) {
    for (let k = -each; k <= each; k++) all.push([w / 2 + k * step, y]);
  }
  return all;
}

/* One line of code, `tall` high from its top left corner: a number is a bar that wide,
   and anything else is that mark, drawn as a line. */
const GLYPHS: Record<string, [wide: number, d: string]> = {
  "/": [0.42, "M.42 0L0 1"],
  "//": [0.82, "M.42 0L0 1M.82 0L.4 1"],
  "{": [
    0.36,
    "M.36 0C.1 0 .2 .1 .2 .28C.2 .44 .14 .5 0 .5C.14 .5 .2 .56 .2 .72C.2 .9 .1 1 .36 1",
  ],
  "}": [
    0.36,
    "M0 0C.26 0 .16 .1 .16 .28C.16 .44 .22 .5 .36 .5C.22 .5 .16 .56 .16 .72C.16 .9 .26 1 0 1",
  ],
  "(": [0.26, "M.26 0Q-.1 .5 .26 1"],
  ")": [0.26, "M0 0Q.36 .5 0 1"],
  "<": [0.46, "M.46 .08L0 .5L.46 .92"],
  ">": [0.46, "M0 .08L.46 .5L0 .92"],
};
function codeLine(x: number, y: number, tall: number, words: string) {
  let left = x;
  return words
    .split(" ")
    .map((word) => {
      const here = left;
      if (+word) {
        left += +word + tall * 0.5;
        return `<rect x="${n(here)}" y="${y}" width="${word}" height="${tall}" rx="${tall / 2}" stroke="none"/>`;
      }
      const [wide, d] = GLYPHS[word];
      left += (wide + 0.5) * tall;
      return `<path fill="none" stroke-width=".270" transform="translate(${n(here)} ${y}) scale(${tall})" d="${d}"/>`;
    })
    .join("");
}

/** Where a drawing goes: on a card's front, 1000 by 1120, or in a link picture, 1000 by
    431 with the title top left and John on the right. */
export type Where = "card" | "link";

/** What is behind John, for the cards that have something:
    dev, lines of code, with words as bars and a few of its marks;
    lead, a route with its stops and where it ends;
    product mind, sticky notes;
    UX designer, the dots of a design canvas;
    puzzle maker, unfurl's four-arrow seal. */
export function motif(id: ShareId, where: Where, field: string, uid = "") {
  const card = where === "card";
  const [w, h] = card ? [1000, 1120] : [1000, 431];
  const tone = (part: number) => mix(field, INK, part);
  switch (id) {
    case "dev": {
      /* Each line is bars for words and a few of the marks code is full of. */
      const tall = card ? 24 : 18;
      const lines: [number, number, string][] = card
        ? [
            [60, 470, "// 110"],
            [110, 526, "150 {"],
            [160, 582, "150"],
            [160, 638, "70 ( )"],
            [110, 694, "}"],
            [60, 750, "80"],
            [740, 470, "< 110 >"],
            [790, 526, "130"],
            [790, 582, "60 { }"],
            [740, 638, "< / 80 >"],
            [740, 750, "// 120"],
          ]
        : [
            [50, 296, "// 150"],
            [50, 336, "120 ( ) {"],
            [90, 376, "110 60"],
          ];
      return `<g fill="${tone(0.1)}" stroke="${tone(0.1)}" stroke-width="${n(tall * 0.27)}" stroke-linecap="round" stroke-linejoin="round">${lines.map(([x, y, words]) => codeLine(x, y, tall, words)).join("")}</g>`;
    }
    case "lead": {
      /* On a card it goes behind his shoulders, never behind his head. */
      const [route, stops, end, k] = card
        ? [
            "M-20 660C120 660 150 760 250 790S400 850 470 880M700 900C760 860 800 760 820 680S880 520 925 472",
            [
              [250, 790],
              [820, 680],
            ],
            [925, 472],
            1,
          ]
        : [
            "M-20 396C90 396 130 318 240 318S400 392 530 322",
            [[240, 318]],
            [530, 322],
            0.8,
          ];
      const color = tone(0.14);
      return `<path d="${route}" fill="none" stroke="${color}" stroke-width="${n(9 * k)}" stroke-linecap="round" stroke-dasharray="${n(26 * k)} ${n(24 * k)}"/><g fill="${color}">${stops.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${n(18 * k)}"/>`).join("")}</g><circle cx="${end[0]}" cy="${end[1]}" r="${n(30 * k)}" fill="${field}" stroke="${color}" stroke-width="${n(9 * k)}"/><circle cx="${end[0]}" cy="${end[1]}" r="${n(11 * k)}" fill="${color}"/>`;
    }
    case "product": {
      const side = card ? 118 : 86;
      const notes: [number, number, number][] = card
        ? [
            [60, 455, -6],
            [205, 540, 5],
            [70, 650, 3],
            [690, 455, 5],
            [845, 520, -6],
            [700, 625, -3],
          ]
        : [
            [70, 262, -5],
            [190, 306, 4],
            [330, 266, -3],
            [455, 310, 6],
          ];
      const k = side / 118;
      return notes
        .map(
          ([x, y, turn]) =>
            `<g transform="translate(${x} ${y}) rotate(${turn} ${side / 2} ${side / 2}) scale(${+k.toFixed(3)})"><rect width="118" height="118" rx="9" fill="${tone(0.1)}"/><path d="M22 42h74M22 68h46" fill="none" stroke="${field}" stroke-width="9" stroke-linecap="round"/></g>`,
        )
        .join("");
    }
    case "designer": {
      /* One even field under the title, from edge to edge. */
      const keep: Keep = card ? [-9, -9, 1009, 410] : [-9, -9, 1009, 228];
      const r = card ? 5.5 : 3.3;
      return `<g fill="${tone(0.16)}">${spots(w, h, 60, 20)
        .filter(([x, y]) => outside(keep, x, y, 6))
        .map(([x, y]) => `<circle cx="${n(x)}" cy="${n(y)}" r="${r}"/>`)
        .join("")}</g>`;
    }
    case "puzzle": {
      /* A few, each whole: clear of the edges, the phone, and him. */
      const [across, seals]: [number, [number, number][]] = card
        ? [
            110,
            [
              [77, 470],
              [542, 470],
              [927, 470],
              [77, 1020],
            ],
          ]
        : [
            80,
            [
              [90, 312],
              [273, 312],
              [456, 312],
            ],
          ];
      return `<defs><g id="seal${uid}" transform="scale(${+(across / 48).toFixed(3)})">${seal(tone(0.085), field)}</g></defs>${seals.map(([x, y]) => `<use href="#seal${uid}" x="${n(x - across / 2)}" y="${n(y - across / 2)}"/>`).join("")}`;
    }
    default:
      return "";
  }
}

// ---------- the résumé's line ----------
/* Nine stops, oldest first, in the color the résumé gives each (data/resume.ts), and each
   one of unfurl's three shapes in turn: the circle, the diamond, the octagon. */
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
/* One stop, `size` across. The last one, now, is larger and has a dot of ink in it. */
function stop(i: number, x: number, y: number, size: number, line: number) {
  const last = i === STOPS.length - 1;
  const across = last ? size * 1.32 : size;
  const k = across / 100;
  return `<path transform="translate(${n(x - across / 2)} ${n(y - across / 2)}) scale(${+k.toFixed(3)})" d="${outlines[i % 3]}" fill="${STOPS[i]}" stroke="${INK}" stroke-width="${n(line / k)}" stroke-linejoin="round"/>${last ? `<circle cx="${n(x)}" cy="${n(y)}" r="${n(across * 0.15)}" fill="${INK}"/>` : ""}`;
}
/** The line over his head, as part of a circle. */
export function arcLine(
  cx: number,
  cy: number,
  r: number,
  from: number,
  to: number,
  size: number,
) {
  const point = (degrees: number) => [
    cx + r * Math.cos((degrees * Math.PI) / 180),
    cy + r * Math.sin((degrees * Math.PI) / 180),
  ];
  const [x0, y0] = point(from);
  const [x1, y1] = point(to);
  const stops = STOPS.map((_, i) => {
    const [x, y] = point(from + ((to - from) * i) / 8);
    return stop(i, x, y, size, 3.5);
  }).join("");
  return `<path d="M${n(x0)} ${n(y0)}A${r} ${r} 0 0 1 ${n(x1)} ${n(y1)}" fill="none" stroke="${INK}" stroke-width="3.500"/>${stops}`;
}
/** The same line laid flat, with a line `line` thick. */
export function flatLine(
  x0: number,
  x1: number,
  y: number,
  size: number,
  line = 3,
) {
  return `<path d="M${x0} ${y}H${x1}" fill="none" stroke="${INK}" stroke-width="${line}"/>${STOPS.map((_, i) => stop(i, x0 + ((x1 - x0) * i) / 8, y, size, line)).join("")}`;
}

// ---------- coffee: the shelf ----------
/* Four coffees John drinks, drawn from their own packages in his line and flat color,
   with the small print left off. Each is drawn from its top left corner.
   Ilse's box: a label with an arch cut out of it, and the name low on the left.
   Persimmon's bag, in its own colors: kraft paper, a white label, the fruit under its
   leaves, and the name in its own hand.
   Sey's box: white, with a corner of its card showing behind the curve of the flap.
   Tandem's bag: kraft paper, a label, and two riders on a tandem. Its front has no name. */
const PACK = `stroke="${INK}" stroke-width="2.600" stroke-linejoin="round"`;
const THIN = `stroke="${INK}" stroke-width="1.500" stroke-linejoin="round"`;
const SANS = "Hanken Grotesk,system-ui,sans-serif";
/* Persimmon's own colors, taken from a photo of the bag in the sun: the paper under the
   label, the label, the fruit, the gray of its leaves, and the ink of its name. */
const PERSIMMON = {
  kraft: "#c5a27c",
  label: "#ebe7dd",
  fruit: "#d99879",
  leaf: "#7b7672",
  ink: "#2e2723",
};
/* Its name as the bag writes it: one loose line, a little uphill, with a long tail. */
const PERSIMMON_NAME =
  "M3 -8C2 -2 1 6 -1 12C-3 17 -7 14 -4 9C-1 4 2 -3 5 -7C7 -10 11 -9 10 -5C9 -1 5 1 4 -1C7 1 11 0 13 -3C15 -5 18 -8 16 -9.500C14 -11 12 -6 13 -3C14 0 18 0 21 -3L23 -9C24 -7 26 -8 28 -8C28 -5 27 -2 28 -1C29 0 31 -2 32 -4L35 -9.500C37 -6 39 -3 37 -1C35.500 0.500 33 0 32.500 -1.500M37 -1C39 0 41 -3 42 -5L44 -9C43 -5 43 -1 45 -0.500C46.500 0 48 -2 49 -4L51 -9C51 -6 50.500 -3 50.500 0C51 -5 54 -10 56 -9C58 -8 56 -3 56.500 0C57 -5 60 -10 62 -9C64 -8 62 -2 63 -0.500C64 0.500 66 -2 67 -4L69 -9C69 -6 68.500 -3 68.500 0C69 -5 72 -10 74 -9C76 -8 74 -3 74.500 0C75 -5 78 -10 80 -9C82 -8 80 -2 81 -0.500C82 0.500 84 -2 85 -4C86 -7 89 -10 91 -9C94 -8 93 -1 90 -0.500C87 0 86 -5 89 -8C91 -9.500 94 -8 96 -8C97 -8 97.500 -4 97.500 0C98 -5 101 -10 103 -9C105 -8 103 -2 104 -0.500C106 1 111 -3 117 -3C121 -3 123 -1 127 -2M45 -14.500v.5";
const COFFEES: readonly { w: number; h: number; draw: string }[] = [
  {
    w: 92,
    h: 124,
    draw: `<rect width="92" height="124" rx="3" fill="#f4cf5b" ${PACK}/><path d="M11 9H81V68.800A42 42 0 0 0 11 68.800Z" fill="${PAPER}" ${THIN}/><text x="8" y="114" font-family="${SANS}" font-weight="800" font-size="37" letter-spacing="-1.500" fill="#30527d">ilse</text>`,
  },
  {
    w: 112,
    h: 124,
    draw: `<path d="M5 6h102l3 114a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4z" fill="${PERSIMMON.kraft}" ${PACK}/><rect x="11" y="6" width="90" height="94" fill="${PERSIMMON.label}" ${THIN}/><ellipse cx="56" cy="43" rx="33" ry="28" fill="${PERSIMMON.fruit}"/><path d="M28 22C34 15.500 42 13.800 50 14.500C61 13.200 71 15 78 19.500C73 19.500 69 20.500 67 22.500C65.500 27 61 29.500 56 31.500C50 30 45 28 41.500 23.500C37 21.500 32 21.500 28 22ZM50 16.500V10.500" fill="none" stroke="${PERSIMMON.leaf}" stroke-width="1.100" stroke-linejoin="round" stroke-linecap="round"/><path transform="translate(22 87) rotate(-4) scale(.520)" d="${PERSIMMON_NAME}" fill="none" stroke="${PERSIMMON.ink}" stroke-width="2.100" stroke-linejoin="round" stroke-linecap="round"/>`,
  },
  {
    w: 104,
    h: 104,
    draw: `<rect width="104" height="104" rx="2" fill="#a9c6ee"/><path d="M0 104A104 104 0 0 1 104 0V104Z" fill="${PAPER}" ${THIN}/><rect width="104" height="104" rx="2" fill="none" ${PACK}/><text x="100" y="95" text-anchor="end" font-family="${SANS}" font-weight="500" font-size="19" letter-spacing="4.400" fill="${INK}">SEY</text>`,
  },
  {
    w: 116,
    h: 120,
    draw: `<path d="M3 0h110l1.500 116a4 4 0 0 1-4 4H5.500a4 4 0 0 1-4-4z" fill="#d8c29d"/><rect x="33.700" width="49.400" height="32" fill="#62b88f" ${THIN}/><path d="M3 0h110l1.500 116a4 4 0 0 1-4 4H5.500a4 4 0 0 1-4-4z" fill="none" ${PACK}/><g fill="none" stroke="${PAPER}" stroke-width="2.400" stroke-linecap="round" stroke-linejoin="round"><circle cx="28.600" cy="88.400" r="14.800"/><circle cx="89.200" cy="88.400" r="14.800"/><path d="M28.600 88.400L39.800 69.900H75.700L65.800 88.400H28.600M71.900 62L89.200 88.400M49 88.400V59.500M60.900 88.400V54.200"/><circle cx="45.900" cy="53.200" r="6.400"/><circle cx="62" cy="47.100" r="6.400"/></g>`,
  },
];
/** A shelf `w` wide with the four coffees standing on it, from `from` to `to` along it,
    each `scale` times as big as it is drawn. `plank` is the address of the shelf's
    drawing. */
export function shelf(
  x: number,
  y: number,
  w: number,
  plank: string,
  from: number,
  to: number,
  scale: number,
) {
  const tall = w / 13.2545;
  const gap =
    (to - from - COFFEES.reduce((sum, { w }) => sum + w * scale, 0)) / 3;
  let left = from;
  const coffees = COFFEES.map(({ w: wide, h, draw }) => {
    const here = at(left, y - h * scale + 1, scale, draw);
    left += wide * scale + gap;
    return here;
  }).join("");
  return `${coffees}<image href="${plank}" x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(tall)}" preserveAspectRatio="none"/><rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(tall)}" fill="none" stroke="${INK}" stroke-width="3"/>`;
}

// ---------- the picture on a back ----------
/* Every back has one picture. Each is drawn from its own top left corner and says how big
   it is, so a layout can place it without a frame wider than it. */
export type BackPicture = {
  w: number;
  h: number;
  inner: string;
  /** It is a sheet of paper already, so it needs no paper behind it. */
  sheet?: boolean;
};

/* The first screen's commit graph (title/scenes/Dev.astro): one digit a square, for how
   dark it is. */
const COMMITS =
  "322301223322222232324233223443344412212110111112213412344323443221111012231113412";
/** His commits: weeks of squares, five shades. On `paper` each square has a square of
    paper under it, so the light ones show on any color. */
function commitGrid(weeks = 15, days = 5, paper = true): BackPicture {
  const [cell, side] = [51, 39];
  const shades: string[][] = [[], [], [], [], []];
  for (let week = 0; week < weeks; week++) {
    for (let day = 0; day < days; day++) {
      shades[+COMMITS[(week * 9 + day) % 81]].push(
        `M${week * cell + 8} ${day * cell + 8}h${side - 16}v${side - 16}h-${side - 16}z`,
      );
    }
  }
  const round = 'stroke-width="16" stroke-linejoin="round"';
  return {
    w: (weeks - 1) * cell + side,
    h: (days - 1) * cell + side,
    inner: `${paper ? `<path fill="${PAPER}" stroke="${PAPER}" ${round} d="${shades.flat().join("")}"/>` : ""}<g fill="#1d3a63" stroke="#1d3a63" ${round}>${shades.map((squares, i) => `<path opacity="${[0.14, 0.3, 0.48, 0.7, 0.94][i]}" d="${squares.join("")}"/>`).join("")}</g>`,
  };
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
/** The team on a call: four tiles, two by two, each the color the site gives that
    teammate. With no gap they fill their box, and only the lines between them are
    drawn. */
function teamCall(w = 196, h = 140, gap = 16, rx = 14): BackPicture {
  const edge = gap
    ? ""
    : `<path d="M${w} 0V${2 * h}M0 ${h}H${2 * w}" fill="none" stroke="${INK}" stroke-width="3"/>`;
  const inner = TEAM.map((mate, i) => {
    const x = (i % 2) * (w + gap);
    const y = Math.floor(i / 2) * (h + gap);
    const tile = `x="${x}" y="${y}" width="${w}" height="${h}"`;
    return `<rect ${tile} rx="${rx}" fill="${mate.field}"/><svg ${tile} viewBox="-8.200 -3 64.400 46" stroke="${INK}" stroke-width="1.600" stroke-linecap="round" stroke-linejoin="round" fill="none">${mate.back}<path fill="${mate.shirt}" d="M6 50c0-9 6-13.500 13-14.500h10c7 1 13 5.500 13 14.500z"/><path fill="${PAPER}" d="M20 29v7c1 3 7 3 8 0v-7"/><ellipse cx="24" cy="22" rx="8.500" ry="10" fill="${PAPER}"/>${mate.hair}</svg>${gap ? `<rect ${tile} rx="${rx}" fill="none" stroke="${INK}" stroke-width="3"/>` : ""}`;
  }).join("");
  return { w: 2 * w + gap, h: 2 * h + gap, inner: inner + edge };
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

/** The résumé's line, 2013 to now, from `left` to `right`: the first and last stops end
    there, and so do the years over them. */
function stopsLine(left = 0, right = 760): BackPicture {
  const [y, size] = [112, 52];
  const text = `font-family="${SANS}" font-weight="650" font-size="56" fill="${INK}"`;
  return {
    w: 760,
    h: 150,
    inner: `${flatLine(left + size / 2, right - (size * 1.32) / 2, y, size, 4)}<text x="${left}" y="42" ${text}>2013</text><text x="${right}" y="42" text-anchor="end" ${text}>Now</text>`,
  };
}

/** A sheet of music: two staves from x0 to x1, and a short tune in quiet ink. */
function sheetMusic(x0 = 40, x1 = 800) {
  const gap = 19;
  const staves = [62, 208];
  // Step 0 is the bottom line of a staff.
  const lineY = (s: number, step: number) =>
    staves[s] + 4 * gap - (step * gap) / 2;
  let lines = "";
  for (const top of staves) {
    for (let i = 0; i < 5; i++) lines += `M${x0} ${top + i * gap}H${x1}`;
    lines += `M${x0} ${top}V${top + 4 * gap}M${x1} ${top}V${top + 4 * gap}M450 ${top}V${top + 4 * gap}`;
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

/** The picture on a card's back, at its own size. */
export function backPicture(id: ShareId): BackPicture {
  switch (id) {
    case "dev":
      return commitGrid();
    case "lead":
      return teamCall();
    case "product":
      return {
        w: 411,
        h: 302,
        inner: at(0, 0, 3.4, page("A")) + at(220.6, 0, 3.4, page("B")),
        sheet: true,
      };
    case "designer":
      return { w: 238.5, h: 311.6, inner: at(0, 0, 1.59, form()), sheet: true };
    case "puzzle":
      return { w: 296, h: 296, inner: board(0, 0, 296) };
    case "resume":
      return stopsLine();
    case "ai":
      return {
        w: 760,
        h: 288,
        inner: `<g transform="translate(-40 -12)">${sheetMusic()}</g>`,
      };
    default:
      return { w: 1, h: 1, inner: "" };
  }
}

/** The same picture made to fill a band 840 by 386 from edge to edge, on a shade of the
    card's color. What doesn't fit is cut off by the band's edge. */
export function backBand(id: ShareId, field: string) {
  const fill = (inner: string) =>
    `<rect width="840" height="386" fill="${mix(field, INK, 0.1)}"/>${inner}`;
  switch (id) {
    case "dev":
      return fill(at(-7.5, -5, 1, commitGrid(17, 8, false).inner));
    case "lead":
      return teamCall(420, 193, 0, 0).inner;
    case "product":
      return fill(at(193, 26, 3.7, page("A")) + at(440, 26, 3.7, page("B")));
    case "designer":
      return fill(at(202, 44, 2.9, form()));
    case "puzzle":
      return fill(board(95, -132, 650));
    case "resume":
      /* Its ends are where the words start and the code ends: 8 of the card's 100 in
         from each side. */
      return fill(at(0, 118, 1, stopsLine(67.2, 772.8).inner));
    case "ai":
      return fill(at(0, 37, 1, sheetMusic(0, 840)));
    default:
      return "";
  }
}

// ---------- the code ----------
/* The Quatrefoil Studio mark, as on the lid of the laptop in the dev scene. */
export const QUATREFOIL =
  "M33.742 14.258A10 10 0 1 1 33.742 33.742A10 10 0 1 1 14.258 33.742A10 10 0 1 1 14.258 14.258A10 10 0 1 1 33.742 14.258Z";
