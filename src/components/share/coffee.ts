/* The coffees John drinks: on the shelf and the table of the coffee nerd's scene on the
   home page (title/scenes/Coffee.astro), and on the shelf in his link picture. */
import { at, INK, mix, n, PAPER, rim, type Tone } from "./art";

/* Five coffees, drawn from their own packages in his line and flat color, with a line
   for each thing in the small print. Each is seen from a little above and to the right, like the other things
   on his table: its front, then its right side and its top going back to the same point.
   Ilse's box: a label with an arch cut out of it, a small bird, and the name low on the
   left.
   Persimmon's bag, in its own colors: kraft paper rolled over to the back at the top, a
   white label that goes with it, the fruit under its leaves, and the name in its own hand.
   Queen City's bag: brown paper with the sprout, the name in its own wide letters, and
   the origin on a label.
   Tandem's bag: kraft paper, a label for the origin, and two riders on a tandem.
   Sey's box: white, with a corner of its card showing behind the curve of the flap. */
const PACK = `stroke="${INK}" stroke-width="2.600" stroke-linejoin="round"`;
const THIN = `stroke="${INK}" stroke-width="1.500" stroke-linejoin="round"`;
const SANS = "Hanken Grotesk,system-ui,sans-serif";

/** Small print: a line for each thing written, from x to x at y, with round ends. */
const written = (
  color: string,
  ...lines: [from: number, to: number, y: number][]
) =>
  `<path d="${lines.map(([from, to, y]) => `M${from} ${y}H${to}`).join("")}" fill="none" stroke="${color}" stroke-width="1.500" stroke-linecap="round"/>`;

/** How far back a box goes: this much to the right, and as much up. */
const DEEP = 12;
/** A box: its front, `w` by `h`, with `print` on it, then its side and its top. */
const box = (w: number, h: number, paper: string, print: string) =>
  `<path d="M0 ${DEEP}L${DEEP} 0H${w + DEEP}L${w} ${DEEP}z" fill="${mix(paper, INK, 0.05)}" ${PACK}/>` +
  `<path d="M${w} ${DEEP}L${w + DEEP} 0V${h}L${w} ${h + DEEP}z" fill="${mix(paper, INK, 0.13)}" ${PACK}/>` +
  at(
    0,
    DEEP,
    1,
    `<rect width="${w}" height="${h}" fill="${paper}"/>${print}<rect width="${w}" height="${h}" fill="none" ${PACK}/>`,
  );
/** A bag: as deep as a box at its foot, pinched to a fold at the top, where it is `lean`
    narrower on each side. The side has the crease it folds along. */
const FOLD = 5;
function bag(w: number, h: number, lean: number, paper: string, print: string) {
  const [right, foot] = [w - lean, h + FOLD];
  const front = `M${lean + 3} ${FOLD}H${right - 3}Q${right} ${FOLD} ${n(right + 0.1)} ${FOLD + 3}L${w} ${foot - 4}Q${w} ${foot} ${w - 4} ${foot}H4Q0 ${foot} 0 ${foot - 4}L${lean} ${FOLD + 3}Q${lean} ${FOLD} ${lean + 3} ${FOLD}z`;
  return (
    `<path d="M${lean + 1} ${FOLD + 1}L${lean + FOLD} 0H${right + FOLD}L${right} ${FOLD + 1}z" fill="${mix(paper, INK, 0.07)}" ${PACK}/>` +
    `<path d="M${right - 1} ${FOLD + 1}L${right + FOLD} 0L${w + DEEP} ${foot - DEEP}L${w - 2} ${foot}z" fill="${mix(paper, INK, 0.2)}" ${PACK}/>` +
    `<path d="M${right + FOLD * 0.5} ${FOLD * 0.7}L${w + DEEP * 0.4} ${n(foot - h * 0.3)}L${w + 1} ${foot - 3}M${w + DEEP * 0.4} ${n(foot - h * 0.3)}L${w + DEEP - 1} ${foot - DEEP}" fill="none" ${THIN}/>` +
    `<path d="${front}" fill="${paper}"/>${at(0, FOLD, 1, print)}<path d="${front}" fill="none" ${PACK}/>`
  );
}

/** A bag rolled over at the top: its front goes up, around, and back down behind. `label`
    is on the front, under its line, and goes around with it. */
const ROLL = 9;
function rolled(
  w: number,
  h: number,
  lean: number,
  paper: string,
  label: string,
) {
  const [right, foot] = [w - lean, h + ROLL];
  const front = `M4 ${foot}Q0 ${foot} 0 ${foot - 4}L${lean} 22C${lean + 0.5} 9 ${lean + 4} 1 ${lean + 13} 1H${right + 11}C${right + 3} 1 ${right + 0.5} 9 ${right} 22L${w} ${foot - 4}Q${w} ${foot} ${w - 4} ${foot}z`;
  const back = [w + DEEP, foot - DEEP];
  return (
    /* The side: the round end of the roll, then down to the foot. */
    `<path d="M${right} 22C${right + 0.5} 9 ${right + 3} 1 ${right + 11} 1C${right + 16} 1 ${right + 17} 7 ${right + 16} 15L${back[0]} ${back[1]}L${w - 2} ${foot}z" fill="${mix(paper, INK, 0.2)}" ${PACK}/>` +
    /* The end of the roll, which hangs down behind. */
    `<path d="M${right + 11} 1C${right + 20} 1 ${right + 22} 8 ${right + 21.5} 16L${right + 20.5} 32Q${right + 20} 35 ${right + 17} 34.500L${right + 11} 33.500Q${right + 8.5} 33 ${right + 8.5} 30.500L${right + 8.5} 22C${right + 8} 16 ${right + 4} 15 ${right + 1} 18C${right + 2} 6 ${right + 5} 1 ${right + 11} 1z" fill="${mix(paper, INK, 0.09)}" ${PACK}/>` +
    `<path d="M${right + 7} 38L${w + DEEP * 0.4} ${n(foot - h * 0.3)}L${w + 1} ${foot - 3}M${w + DEEP * 0.4} ${n(foot - h * 0.3)}L${back[0] - 1} ${back[1]}" fill="none" ${THIN}/>` +
    `<path d="${front}" fill="${paper}"/>${label}<path d="${front}" fill="none" ${PACK}/>`
  );
}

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

/* Queen City's, from the photo on its own shop: the paper, what is printed on it, the
   label, and the label's ink. */
const QUEEN_CITY = {
  paper: "#66532f",
  print: "#f7e6d0",
  label: "#d5b57f",
  ink: "#3b6072",
};
/* Its letters, each from its top left corner and 10 tall, with how wide it is. The ends
   spread, as on the bag. */
const WESTERN: Record<string, [wide: number, d: string]> = {
  Q: [
    7.6,
    "M3.7 0Q7.400 0 7.400 5T3.700 10 0 5 3.700 0zM3.700 1.900Q2.500 1.900 2.500 5T3.700 8.100 4.900 5 3.700 1.900zM3.600 7.200L5 6.500Q6.400 8.700 8.800 8.800L8 10.800Q5 10.800 3.600 7.200z",
  ],
  U: [
    7.8,
    "M0 0H3.200Q2.600 3 2.600 6.200 2.600 8.200 3.900 8.200 5.200 8.200 5.200 6.200 5.200 3 4.600 0H7.800Q7.200 3 7.200 6.200 7.200 10 3.900 10 .6 10 .6 6.200 .6 3 0 0z",
  ],
  E: [
    6.6,
    "M0 0H6.600V3Q5.200 1.700 2.700 1.700V4.200H3.600Q4.600 4.200 5.200 3.300V6.700Q4.600 5.800 3.600 5.800H2.700V8.300Q5.200 8.300 6.600 7V10H0Q.6 5 0 0z",
  ],
  N: [
    8,
    "M0 0H2.900L5.600 5.600Q5.600 2.600 5 0H8Q7.400 5 7.600 10H5.200L2.400 4.200Q2.400 7.600 3 10H0Q.6 5 0 0z",
  ],
  C: [
    7,
    "M7 3.600V.2H5.900L5.300 .9Q4.600 0 3.600 0 0 0 0 5T3.600 10Q5.600 10 7 8.200L6.200 6.900Q5.200 8.200 4 8.200 2.500 8.200 2.500 5T4 1.800Q5.400 1.800 5.800 3.600z",
  ],
  I: [3.2, "M0 0H3.200Q2.400 5 3.200 10H0Q.8 5 0 0z"],
  T: [
    7,
    "M0 0H7V3Q6 1.800 4.600 1.800 4.400 6 5.100 10H1.900Q2.600 6 2.400 1.800 1 1.800 0 3z",
  ],
  Y: [
    7.6,
    "M0 0H3L3.900 3.200 4.800 0H7.600Q5.600 3 5.100 6 5.100 8 5.500 10H2.200Q2.600 8 2.600 6 2 3 0 0z",
  ],
  O: [
    7.4,
    "M3.700 0Q7.400 0 7.400 5T3.700 10 0 5 3.700 0zM3.700 1.900Q2.500 1.900 2.500 5T3.700 8.100 4.900 5 3.700 1.900z",
  ],
  F: [
    6.4,
    "M0 0H6.600V3Q5.200 1.700 2.700 1.700V4.200H3.600Q4.600 4.200 5.200 3.300V6.700Q4.600 5.800 3.600 5.800H2.700Q2.700 8 3.600 10H-.3Q.6 5 0 0z",
  ],
  " ": [3.6, ""],
};
/** A line of them, `size` tall, its middle at x and the foot of its letters on y. `bend`
    is how far around the circle it sits on is, or none for a straight line. */
function western(
  words: string,
  x: number,
  y: number,
  size: number,
  gap: number,
  bend = 0,
) {
  const k = size / 10;
  const letters = [...words].map((letter) => WESTERN[letter]);
  const wide = letters.reduce((sum, [w]) => sum + w + gap, -gap);
  let from = -wide / 2;
  return letters
    .map(([w, d]) => {
      const middle = (from + w / 2) * k;
      from += w + gap;
      const turn = bend ? (middle / bend) * (180 / Math.PI) : 0;
      return bend
        ? `<path fill-rule="evenodd" transform="translate(${n(x)} ${n(y + bend)}) rotate(${n(turn)}) translate(${n((-w / 2) * k)} ${n(-bend - size)}) scale(${k})" d="${d}"/>`
        : `<path fill-rule="evenodd" transform="translate(${n(x + middle - (w / 2) * k)} ${n(y - size)}) scale(${k})" d="${d}"/>`;
    })
    .join("");
}
/** Its sprout, 34 wide and 27 tall: two leaves out to the sides, a bud, and a root. */
const SPROUT =
  "M17.900 12.500C21 9.500 25 11.800 28 13.800 30 15.300 32 15.700 34 15.200 31 17.900 27 17.500 24 15.700 22 14.400 20 13 17.900 13zM16.100 12.500C13 9.500 9 11.800 6 13.800 4 15.300 2 15.700 0 15.200 3 17.900 7 17.500 10 15.700 12 14.400 14 13 16.100 13zM16.500 11C12.800 8 13.200 4.500 15 .5 16.600 3.500 17.300 7 16.900 11zM17.500 11C21.200 8 20.800 4.500 19 .5 17.400 3.500 16.700 7 17.100 11zM16.500 10H17.500L17.700 22.500A1.600 2.200 0 1 1 16.300 22.500z";
const queenCity = (w: number) => {
  const { print, label, ink } = QUEEN_CITY;
  const middle = w / 2;
  const left = 13;
  return (
    `<g fill="${print}">${at(middle - 17, 6, 1, `<path d="${SPROUT}"/>`)}${western("QUEEN CITY", middle, 48, 10.5, 1.1, 125)}${western("COFFEE", middle, 65.5, 10.5, 1.5)}</g>` +
    `<rect x="${left - 2.2}" y="73" width="${w - 21.6}" height="45" rx="2.500" fill="${label}"/>` +
    `<rect x="${left}" y="75.200" width="${w - 26}" height="40.600" rx="1.500" fill="none" stroke="${ink}" stroke-width="1"/>` +
    written(
      ink,
      [middle - 17, middle + 17, 83.5],
      [middle - 27, middle + 27, 91.5],
      [middle - 27, middle - 7, 99.5],
      [middle - 2, middle + 27, 99.5],
      [middle - 20, middle + 6, 107.5],
      [middle + 11, middle + 20, 107.5],
    )
  );
};

type Coffee = {
  id: string;
  /** Who roasts it, the way the bag says it. */
  name: string;
  roaster: { name: string; url: string };
  /** How wide and tall the whole drawing is, and the drawing, from its top left corner. */
  w: number;
  h: number;
  draw: string;
};
const boxed = (w: number, h: number, paper: string, print: string) => ({
  w: w + DEEP,
  h: h + DEEP,
  draw: box(w, h, paper, print),
});
const bagged = (
  w: number,
  h: number,
  lean: number,
  paper: string,
  print: string,
) => ({
  w: w + DEEP,
  h: h + FOLD,
  draw: bag(w, h, lean, paper, print),
});

/** Ilse's bird, 10 wide. */
const BIRD =
  "M0 3.500L2.600 2.200C3 .4 5.200 0 6 1.700 7.600 2.600 9.500 4.600 10.500 7.600L7.600 7C6.600 8.600 4.400 8.800 3 7.600 1.900 6.600 1.900 5 2.300 3.900z";

/** The four on the shelf, left to right. */
export const SHELF: readonly Coffee[] = [
  {
    id: "ilse",
    name: "Ilse",
    roaster: { name: "Ilse Coffee", url: "https://ilsecoffee.com/" },
    ...boxed(
      92,
      124,
      "#f4cf5b",
      `<path d="M11 9H81V68.800A42 42 0 0 0 11 68.800Z" fill="${PAPER}" ${THIN}/><g fill="${INK}">${at(40.8, 15.5, 1, `<path d="${BIRD}"/>`)}</g>${written(INK, [17, 27, 16.5], [29, 63, 31.5], [36, 44, 38.3], [47.5, 56, 38.3])}<text x="8" y="114" font-family="${SANS}" font-weight="800" font-size="37" letter-spacing="-1.500" fill="#30527d">ilse</text>`,
    ),
  },
  {
    id: "persimmon",
    name: "Persimmon",
    roaster: { name: "Persimmon Coffee", url: "https://persimmoncoffee.com/" },
    w: 112 + DEEP + 4,
    h: 124 + ROLL,
    draw: rolled(
      112,
      124,
      4,
      PERSIMMON.kraft,
      `<path d="M12.500 22C13 9 16 1 24 1H110C103 1 100 9 99.500 22L101 107H11z" fill="${PERSIMMON.label}" ${THIN}/><g transform="translate(0 9)"><ellipse cx="56" cy="43" rx="33" ry="28" fill="${PERSIMMON.fruit}"/><path d="M28 22C34 15.500 42 13.800 50 14.500C61 13.200 71 15 78 19.500C73 19.500 69 20.500 67 22.500C65.500 27 61 29.500 56 31.500C50 30 45 28 41.500 23.500C37 21.500 32 21.500 28 22ZM50 16.500V10.500" fill="none" stroke="${PERSIMMON.leaf}" stroke-width="1.100" stroke-linejoin="round" stroke-linecap="round"/><path transform="translate(22 87) rotate(-4) scale(.520)" d="${PERSIMMON_NAME}" fill="none" stroke="${PERSIMMON.ink}" stroke-width="2.100" stroke-linejoin="round" stroke-linecap="round"/></g>`,
    ),
  },
  {
    id: "queen-city",
    name: "Queen City",
    roaster: {
      name: "Queen City Collective Coffee",
      url: "https://queencitycollectivecoffee.com/",
    },
    ...bagged(104, 128, 3, QUEEN_CITY.paper, queenCity(104)),
  },
  {
    id: "tandem",
    name: "Tandem",
    roaster: {
      name: "Tandem Coffee Roasters",
      url: "https://www.tandemcoffee.com/",
    },
    ...bagged(
      116,
      120,
      3,
      "#d8c29d",
      `<path d="M30.500 1.300H85.500V34H30.500z" fill="#62b88f" ${THIN}/>${written(INK, [47, 69, 11.5], [40, 58, 23.5], [61.5, 76, 23.5])}<g fill="none" stroke="${PAPER}" stroke-width="2.400" stroke-linecap="round" stroke-linejoin="round"><circle cx="28.600" cy="88.400" r="14.800"/><circle cx="89.200" cy="88.400" r="14.800"/><path d="M28.600 88.400L39.800 69.900H75.700L65.800 88.400H28.600M71.900 62L89.200 88.400M49 88.400V59.500M60.900 88.400V54.200"/><circle cx="45.900" cy="53.200" r="6.400"/><circle cx="62" cy="47.100" r="6.400"/></g>`,
    ),
  },
];
/** The one already on the table. */
export const TABLE: Coffee = {
  id: "sey",
  name: "Sey",
  roaster: { name: "Sey Coffee", url: "https://www.seycoffee.com/" },
  ...boxed(
    104,
    104,
    PAPER,
    `<path d="M0 0H57A57 59 0 0 1 0 59z" fill="#f4a6a0" ${PACK}/>${written(INK, [9.5, 39.5, 13], [9.5, 22.5, 19.8], [26, 31.5, 19.8])}<text x="100" y="95" text-anchor="end" font-family="${SANS}" font-weight="500" font-size="19" letter-spacing="4.400" fill="${INK}">SEY</text>`,
  ),
};

/* The shelf's wood, as seen from where the coffees are: its front edge, then its top and
   its right end going back to the same point. One long plank, so its grain never repeats
   or mirrors: each line wanders on its own, bends around the knots, and breaks off now
   and then. */
const WOOD = {
  top: "#ecc48f",
  edge: "#c89c6b",
  end: "#a97d4f",
  grain: "#d2a268",
};
/** Numbers from 0 to 1 that look random and are the same in every build. */
function dice(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
/** A curve through every point. */
const through = (points: [number, number][]) =>
  points
    .map(([x, y], i) => {
      if (!i) return `M${n(x)} ${n(y)}`;
      const [a, b] = [points[i - 1], points[i + 1] ?? [x, y]];
      const z = points[i - 2] ?? a;
      return `C${n(a[0] + (x - z[0]) / 6)} ${n(a[1] + (y - z[1]) / 6)} ${n(x - (b[0] - a[0]) / 6)} ${n(y - (b[1] - a[1]) / 6)} ${n(x)} ${n(y)}`;
    })
    .join("");
/** The plank, `w` wide from x, its top running `deep` back and its front `tall`. The
    front corner of its top is at y 0. `line` goes on its outlines. */
export function plank(
  x: number,
  w: number,
  deep: number,
  tall: number,
  line: string,
) {
  const roll = dice(11);
  const knots: { u: number; v: number; r: number }[] = [];
  for (let u = x + 90 + roll() * 120; u < x + w - 60; u += 230 + roll() * 330)
    knots.push({ u, v: 0.3 + roll() * 0.42, r: 0.075 + roll() * 0.05 });
  /** From along the plank and how far back, to the drawing. */
  const place = (u: number, v: number): [number, number] => [
    u + v * deep,
    -v * deep,
  ];
  const lines: string[] = [];
  for (let k = 0; k < 7; k++) {
    const rest = 0.1 + (k + (roll() - 0.5) * 0.5) * 0.135;
    const waves = [620, 270, 130].map((long, i) => ({
      long: long * (0.8 + roll() * 0.5),
      from: roll() * 7,
      high: [0.03, 0.02, 0.008][i],
    }));
    let u = x - roll() * 200;
    while (u < x + w) {
      const until = u + 170 + roll() * 520;
      const points: [number, number][] = [];
      for (; u <= until; u += 22) {
        if (u < x + 6 || u > x + w - 6) continue;
        let v = rest;
        for (const { long, from, high } of waves)
          v += Math.sin((u / long) * 2 * Math.PI + from) * high;
        for (const knot of knots) {
          const off = rest - knot.v;
          v +=
            Math.sign(off) *
            knot.r *
            1.5 *
            Math.exp(-(((u - knot.u) / 46) ** 2)) *
            Math.exp(-Math.abs(off) / 0.22);
        }
        points.push(place(u, Math.min(0.94, Math.max(0.06, v))));
      }
      if (points.length > 2) lines.push(through(points));
      u += 16 + roll() * 90;
    }
  }
  const rings = knots.flatMap(({ u, v, r }) =>
    [1, 0.42].map((size) => {
      const round = Array.from({ length: 9 }, (_, i): [number, number] => {
        const turn = (i / 8) * 2 * Math.PI;
        return place(
          u + Math.cos(turn) * r * size * deep * 2.6,
          v + Math.sin(turn) * r * size,
        );
      });
      return through(round);
    }),
  );
  const [right, back] = [x + w, x + w + deep];
  return (
    `<path d="M${n(x)} 0L${n(x + deep)} ${n(-deep)}H${n(back)}L${n(right)} 0z" fill="${WOOD.top}"/>` +
    `<path d="${lines.join("")}${rings.join("")}" fill="none" stroke="${WOOD.grain}" stroke-width="${n(deep / 20)}" stroke-linecap="round"/>` +
    `<path d="M${n(right)} 0L${n(back)} ${n(-deep)}V${n(tall - deep)}L${n(right)} ${n(tall)}z" fill="${WOOD.end}"/>` +
    `<path d="M${n(x)} 0H${n(right)}V${n(tall)}H${n(x)}z" fill="${WOOD.edge}"/>` +
    `<path d="M${n(x)} 0H${n(right)}V${n(tall)}H${n(x)}zL${n(x + deep)} ${n(-deep)}H${n(back)}V${n(tall - deep)}L${n(right)} ${n(tall)}M${n(right)} 0L${n(back)} ${n(-deep)}" fill="none" stroke-linejoin="round" ${line}/>`
  );
}

/** A shelf `w` wide with all five coffees standing on it, from `from` to `to` along it,
    each `scale` times as big as it is drawn. Its top's front edge is at y. */
export function shelf(
  x: number,
  y: number,
  w: number,
  from: number,
  to: number,
  scale: number,
) {
  const all = [...SHELF.slice(0, 2), TABLE, ...SHELF.slice(2)];
  const wide = all.reduce((sum, { w }) => sum + w * scale, 0);
  const gap = (to - from - wide) / (all.length - 1);
  let left = from;
  const coffees = all
    .map(({ w, h, draw: coffee }) => {
      const [reach, foot] = [18 * scale, y - 5];
      const here =
        `<path d="M${n(left + 6)} ${n(foot)}l${n(reach)} ${n(-reach)}h${n(w * scale)}l${n(-reach)} ${n(reach)}z" fill="${INK}" opacity=".22"/>` +
        at(left, foot - h * scale, scale, coffee);
      left += w * scale + gap;
      return here;
    })
    .join("");
  return (
    at(0, y, 1, plank(x, w, 40, 34, `stroke="${INK}" stroke-width="3"`)) +
    coffees
  );
}

// ---------- the wall behind the shelf ----------
/** One bean, 40 long, its crease cut out of it. */
const bean = (x: number, y: number, turn: number, { on, off }: Tone) =>
  `<g transform="translate(${n(x)} ${n(y)}) rotate(${turn})"><ellipse rx="20" ry="13.500" fill="${on}"/><path d="M-19 1.500C-11 -7 -5 -4 0 0S11 7 19 -1.500" fill="none" stroke="${off}" stroke-width="3.600"/></g>`;
/** Beans in even rows, like wrapping paper, with the edge a card's back has. The picture
    is `w` by `h`. */
export function beans(w: number, h: number, tone: (part: number) => string) {
  const [across, down, edge] = [74, 46, 18];
  const colors = { on: tone(0.1), off: tone(0.015) };
  let all = "";
  for (let row = 0; row * down < h + down; row++) {
    for (let i = 0; i * across < w + across; i++) {
      const x = 12 + (i + (row % 2) / 2) * across;
      all += bean(x, 44 + (row - 0.5) * down, (i + row) % 2 ? 38 : -38, colors);
    }
  }
  return `<rect width="${w}" height="${h}" fill="${colors.off}"/>${all}${rim(w, h, edge, tone(0.17))}`;
}
