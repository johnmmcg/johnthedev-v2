/* The coffees on the coffee nerd's shelf: on his link picture, and in his scene on the home
   page (title/scenes/Coffee.astro). */
import type { Letter } from "../../data/share";
import { at, INK, n, PAPER } from "./art";

/* Four coffees John drinks, drawn from their own packages in his line and flat color,
   with the small print left off. Each is drawn from its top left corner.
   Ilse's box: a label with an arch cut out of it, and the name low on the left.
   Persimmon's bag, in its own colors: kraft paper, a white label, the fruit under its
   leaves, and the name in its own hand.
   Sey's box: white, with a corner of its card showing behind the curve of the flap.
   Tandem's bag: kraft paper, a label, and two riders on a tandem. Its front has no name.
   The names are still being chosen (data/share.ts): each brand's own (A), or a squiggle
   with the same weight, slant, and spacing that says nothing (B). */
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
type Names = Partial<Record<Letter, string>>;
export const COFFEES: readonly {
  w: number;
  h: number;
  draw: string;
  name?: Names;
}[] = [
  {
    w: 92,
    h: 124,
    draw: `<rect width="92" height="124" rx="3" fill="#f4cf5b" ${PACK}/><path d="M11 9H81V68.800A42 42 0 0 0 11 68.800Z" fill="${PAPER}" ${THIN}/>`,
    name: {
      A: `<text x="8" y="114" font-family="${SANS}" font-weight="800" font-size="37" letter-spacing="-1.500" fill="#30527d">ilse</text>`,
      B: `<path d="M12 104C15 90 23 88 26 97S33 113 39 101 49 87 53 97 61 112 71 95" fill="none" stroke="#30527d" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`,
    },
  },
  {
    w: 112,
    h: 124,
    draw: `<path d="M5 6h102l3 114a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4z" fill="${PERSIMMON.kraft}" ${PACK}/><rect x="11" y="6" width="90" height="94" fill="${PERSIMMON.label}" ${THIN}/><ellipse cx="56" cy="43" rx="33" ry="28" fill="${PERSIMMON.fruit}"/><path d="M28 22C34 15.500 42 13.800 50 14.500C61 13.200 71 15 78 19.500C73 19.500 69 20.500 67 22.500C65.500 27 61 29.500 56 31.500C50 30 45 28 41.500 23.500C37 21.500 32 21.500 28 22ZM50 16.500V10.500" fill="none" stroke="${PERSIMMON.leaf}" stroke-width="1.100" stroke-linejoin="round" stroke-linecap="round"/>`,
    name: {
      A: `<path transform="translate(22 87) rotate(-4) scale(.520)" d="${PERSIMMON_NAME}" fill="none" stroke="${PERSIMMON.ink}" stroke-width="2.100" stroke-linejoin="round" stroke-linecap="round"/>`,
      B: `<path transform="translate(22 87) rotate(-4) scale(.520)" d="M3 -8C-2 10 -8 16 -3 5C2 -6 9 -13 9 -5C9 1 3 1 8 0C16 -2 15 -11 20 -9S18 1 25 -1S30 -11 35 -9S34 1 41 -1S45 -11 50 -9S49 1 56 -1S61 -11 66 -9S65 1 72 -1S77 -11 82 -9S81 1 88 -1C100 -4 104 1 127 -2" fill="none" stroke="${PERSIMMON.ink}" stroke-width="2.100" stroke-linejoin="round" stroke-linecap="round"/>`,
    },
  },
  {
    w: 104,
    h: 104,
    draw: `<rect width="104" height="104" rx="2" fill="#a9c6ee"/><path d="M0 104A104 104 0 0 1 104 0V104Z" fill="${PAPER}" ${THIN}/><rect width="104" height="104" rx="2" fill="none" ${PACK}/>`,
    name: {
      A: `<text x="100" y="95" text-anchor="end" font-family="${SANS}" font-weight="500" font-size="19" letter-spacing="4.400" fill="${INK}">SEY</text>`,
      B: `<path d="M33 92C35 84 39 84 40 89S44 94 46 85M53 92C55 84 59 84 60 89S64 94 66 85M73 92C75 84 79 84 80 89S84 94 86 85" fill="none" stroke="${INK}" stroke-width="1.900" stroke-linecap="round" stroke-linejoin="round"/>`,
    },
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
  names: Letter = "A",
) {
  const tall = w / 13.2545;
  const gap =
    (to - from - COFFEES.reduce((sum, { w }) => sum + w * scale, 0)) / 3;
  let left = from;
  const coffees = COFFEES.map(({ w: wide, h, draw, name }) => {
    const here = at(
      left,
      y - h * scale + 1,
      scale,
      draw + (name?.[names] ?? ""),
    );
    left += wide * scale + gap;
    return here;
  }).join("");
  return `${coffees}<image href="${plank}" x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(tall)}" preserveAspectRatio="none"/><rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(tall)}" fill="none" stroke="${INK}" stroke-width="3"/>`;
}
