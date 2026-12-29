/* What the share cards draw besides John: the agents he conducts, the résumé's line, and
   the tools the other drawings here use. What is behind him is in front.ts, the pictures
   on the backs are in back.ts, the résumé's and the UX designer's are in files of their
   own, the music is in score.ts, unfurl's own pieces are in unfurl.ts, and the coffees are
   in coffee.ts. All of it is SVG made when the site is built. */
import { outlines } from "../sections/hood/math/shapes";

export const INK = "#1c1814";
export const PAPER = "#fffdf8";

export const n = (value: number) => String(+value.toFixed(1));
export const at = (x: number, y: number, scale: number, inner: string) =>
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

/** The same drawing all in black, to cut it out of a card's foil (foil.ts). */
export const blacked = (inner: string) =>
  `<filter id="black"><feColorMatrix values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0"/></filter><g filter="url(#black)">${inner}</g>`;

// ---------- the agents ----------
/* Three, for the three John works with: Claude, OpenAI, and Gemini. Each is its company's
   own mark, in a box 24 across. The outlines are the ones Simple Icons traces from the
   official marks (simpleicons.org: Claude, OpenAI, Google Gemini). */
export const CLAUDE =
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

export type AgentKey = "claude" | "openai" | "gemini";

/* Each mark in John's line and flat color. The ink goes around the outside of each, so the mark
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

/** Where one stands: its middle, the line its feet are on, and how wide it is. */
export type Standing = readonly [
  key: AgentKey,
  x: number,
  y: number,
  w: number,
];

/** The agents in a row, in the units of the drawing they are in. Each is drawn in a box
    66 by 64 with its feet 55 down. */
export const agents = (row: readonly Standing[], uid = "") =>
  row
    .map(([key, x, y, w]) => {
      const h = (w * 64) / 66;
      return `<svg x="${n(x - w / 2)}" y="${n(y - h * (55 / 64))}" width="${w}" height="${n(h)}" viewBox="0 0 66 64" overflow="visible" fill="none" stroke="${INK}" stroke-width="2.500" stroke-linecap="round" stroke-linejoin="round">${inked[key](uid + key)}</svg>`;
    })
    .join("");

/* Where the middle of each mark is in that box. */
const MIDDLE: Record<AgentKey, number> = {
  claude: 30.5,
  openai: 30.5,
  gemini: 31.5,
};
/** One agent's mark as the head of a note: its middle at x and y, `across` wide. */
export function agentHead(
  key: AgentKey,
  x: number,
  y: number,
  across: number,
  uid: string,
) {
  const w = (across * 66) / 48;
  const k = w / 66;
  return agents([[key, x, y + (55 - MIDDLE[key]) * k, w]], uid);
}

/** The staff they stand on: five lines from x0 to x1, the first at `top`. */
export const staff = (
  top: number,
  gap: number,
  x0: number,
  x1: number,
  color = `${INK}47`,
  width = 3,
) =>
  `<path fill="none" stroke="${color}" stroke-width="${width}" d="${[0, 1, 2, 3, 4].map((i) => `M${x0} ${top + i * gap}H${x1}`).join("")}"/>`;

// ---------- the résumé's line ----------
/* Nine stops, oldest first, in the color the résumé gives each (data/resume.ts), and each
   one of unfurl's three shapes in turn: the circle, the diamond, the octagon. */
export const STOPS = [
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
export function stop(
  i: number,
  x: number,
  y: number,
  size: number,
  line: number,
  foil = false,
) {
  const last = i === STOPS.length - 1;
  const across = last ? size * 1.32 : size;
  const k = across / 100;
  return `<path transform="translate(${n(x - across / 2)} ${n(y - across / 2)}) scale(${+k.toFixed(3)})" d="${outlines[i % 3]}" fill="${foil ? "#fff" : STOPS[i]}" stroke="${foil ? "#000" : INK}" stroke-width="${n(line / k)}" stroke-linejoin="round"/>${last ? `<circle cx="${n(x)}" cy="${n(y)}" r="${n(across * 0.15)}" fill="${foil ? "#000" : INK}"/>` : ""}`;
}
/** The line over his head on the résumé card, just short of half a circle, or the foil on
    its stops. */
export const overHead = (foil = false) =>
  arcLine(500, 810, 400, 184, 356, 50, foil);
/** A line of stops along part of a circle. */
function arcLine(
  cx: number,
  cy: number,
  r: number,
  from: number,
  to: number,
  size: number,
  foil: boolean,
) {
  const point = (degrees: number) => [
    cx + r * Math.cos((degrees * Math.PI) / 180),
    cy + r * Math.sin((degrees * Math.PI) / 180),
  ];
  const [x0, y0] = point(from);
  const [x1, y1] = point(to);
  const stops = STOPS.map((_, i) => {
    const [x, y] = point(from + ((to - from) * i) / 8);
    return stop(i, x, y, size, 3.5, foil);
  }).join("");
  if (foil) return stops;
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

// ---------- the code ----------
/* The Quatrefoil Studio mark, as on the lid of the laptop in the dev scene. */
export const QUATREFOIL =
  "M33.742 14.258A10 10 0 1 1 33.742 33.742A10 10 0 1 1 14.258 33.742A10 10 0 1 1 14.258 14.258A10 10 0 1 1 33.742 14.258Z";

// ---------- what is behind him ----------
/** The edge of a card's back: up the left side, across the top, and down the right, with
    round corners inside. */
export const rim = (w: number, h: number, edge: number, color: string) =>
  `<path fill="${color}" d="M0 0V${h}H${edge}V${edge * 1.5}q0 ${-edge / 2} ${edge / 2} ${-edge / 2}H${w - 1.5 * edge}q${edge / 2} 0 ${edge / 2} ${edge / 2}V${h}H${w}V0z"/>`;

/** Where a drawing goes: on a card's front, 1000 by 1120, or in a link picture, 1000 by
    431 with the title top left and John on the right. */
export type Where = "card" | "link";
/** One shade darker than the card for a shape, and the card's own color for what is cut
    out of it. */
export type Tone = { on: string; off: string };
export type Spot = readonly [x: number, y: number, scale: number];

export const ROUND =
  'fill="none" stroke-linecap="round" stroke-linejoin="round"';
export const line = (d: string, color: string, width: number) =>
  `<path d="${d}" ${ROUND} stroke="${color}" stroke-width="${width}"/>`;
export const plate = (
  w: number,
  h: number,
  r: number,
  fill: string,
  x = 0,
  y = 0,
) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"/>`;
export const dot = (x: number, y: number, r: number, fill: string) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
