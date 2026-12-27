/* What is behind John on the front of a share card and on a link picture: one quiet thing
   in a shade of the card's own color, laid out for each shape. Each keeps clear of the
   title and of his face, and none of them moves. */
import type { Letter, Picks, ShareId } from "../../data/share";
import { at, INK, mix, n } from "./art";
import { skills, type Skill } from "./symbols";
import { node, seal, shape } from "./unfurl";

/** Where a drawing goes: on a card's front, 1000 by 1120, or in a link picture, 1000 by
    431 with the title top left and John on the right. */
export type Where = "card" | "link";
/** One shade darker than the card for a shape, and the card's own color for what is cut
    out of it. */
type Tone = { on: string; off: string };
type Spot = readonly [x: number, y: number, scale: number];

const ROUND = 'fill="none" stroke-linecap="round" stroke-linejoin="round"';
const line = (d: string, color: string, width: number) =>
  `<path d="${d}" ${ROUND} stroke="${color}" stroke-width="${width}"/>`;
const plate = (w: number, h: number, r: number, fill: string, x = 0, y = 0) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"/>`;
const dot = (x: number, y: number, r: number, fill: string) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;

// ---------- dev: the whole stack ----------
/* Each piece is a flat shape with its detail cut out, drawn from its top left corner. */
const stack = {
  /** Two servers in a rack, 160 by 134. */
  server: ({ on, off }: Tone) =>
    [0, 72]
      .map(
        (y) =>
          plate(160, 62, 14, on, 0, y) +
          dot(27, y + 31, 7.5, off) +
          dot(52, y + 31, 7.5, off) +
          line(`M88 ${y + 31}H134`, off, 9),
      )
      .join(""),
  /** A database, 130 by 156. */
  database: ({ on, off }: Tone) =>
    `<path fill="${on}" d="M0 24a65 24 0 0 1 130 0V132a65 24 0 0 1-130 0z"/>` +
    [24, 63, 102]
      .map((y) => line(`M0 ${y}a65 24 0 0 0 130 0`, off, 8))
      .join(""),
  /** A table with a row picked out, 156 by 124. */
  table: ({ on, off }: Tone) =>
    plate(156, 124, 14, on) +
    line("M0 36H156M0 80H156M54 36V124", off, 8) +
    line("M20 18H38M74 18H112", off, 8),
  /** A request's body in braces, 150 by 112. */
  request: ({ on }: Tone) =>
    line(
      "M34 0C6 0 26 48 0 56C26 64 6 112 34 112M116 0C144 0 124 48 150 56C124 64 144 112 116 112",
      on,
      12,
    ) + line("M56 34H94M56 56H80M56 78H94", on, 12),
  /** A page in a browser, 200 by 156. */
  browser: ({ on, off }: Tone) =>
    plate(200, 156, 16, on) +
    line("M0 36H200", off, 7) +
    dot(21, 18, 5.5, off) +
    dot(39, 18, 5.5, off) +
    dot(57, 18, 5.5, off) +
    plate(66, 62, 8, off, 20, 58) +
    line("M108 66H176M108 88H152", off, 9) +
    plate(52, 20, 10, off, 104, 104),
  /** The same page on a phone, 84 by 156. */
  phone: ({ on, off }: Tone) =>
    plate(84, 156, 18, on) +
    line("M34 15H50", off, 6) +
    plate(52, 42, 7, off, 16, 32) +
    line("M20 93H64M20 112H46", off, 8) +
    plate(52, 14, 7, off, 16, 128),
  /** A form field being typed in, 176 by 62. */
  field: ({ on, off }: Tone) =>
    plate(176, 62, 14, on) +
    plate(156, 42, 7, off, 10, 10) +
    line("M28 31H78", on, 9) +
    line("M96 20V42", on, 6),
  /** A button with the pointer on it, 150 by 84. */
  button: ({ on, off }: Tone) =>
    plate(150, 58, 16, on) +
    line("M36 29H92", off, 9) +
    `<path transform="translate(104 34)" fill="${on}" stroke="${off}" stroke-width="7" stroke-linejoin="round" paint-order="stroke" d="M0 0V46L12 36 20 53 30 48 22 32 38 30z"/>`,
};
/* The back end on the left, the front end on the right. */
const STACK: Record<Where, [keyof typeof stack, ...Spot][]> = {
  card: [
    ["server", 44, 432, 1],
    ["database", 228, 506, 0.96],
    ["table", 44, 612, 1],
    ["request", 44, 788, 0.9],
    ["browser", 756, 432, 1],
    ["phone", 654, 506, 0.92],
    ["field", 780, 634, 1],
    ["button", 794, 754, 1.08],
  ],
  link: [
    ["server", 50, 297, 0.64],
    ["database", 178, 288, 0.66],
    ["browser", 330, 288, 0.66],
    ["phone", 484, 288, 0.66],
  ],
};

// ---------- lead ----------
/* A: a conversation. Bubbles of three sizes, his tail toward him. */
const bubble = (w: number, h: number, tail: number, side: 1 | -1) => {
  const r = Math.min(44, h / 2);
  return `M${r} 0H${w - r}A${r} ${r} 0 0 1 ${w} ${r}V${h - r}A${r} ${r} 0 0 1 ${w - r} ${h}H${tail + 26}Q${tail + 12 * side} ${h + 18} ${tail + 34 * side} ${h + 40}Q${tail - 12} ${h + 30} ${tail - 26} ${h}H${r}A${r} ${r} 0 0 1 0 ${h - r}V${r}A${r} ${r} 0 0 1 ${r} 0Z`;
};
const says = {
  words: ({ on, off }: Tone) =>
    `<path fill="${on}" d="${bubble(290, 150, 216, 1)}"/>` +
    line("M50 52H240M50 98H168", off, 15),
  typing: ({ on, off }: Tone) =>
    `<path fill="${on}" d="${bubble(230, 126, 70, -1)}"/>` +
    [68, 115, 162].map((x) => dot(x, 63, 13, off)).join(""),
  yes: ({ on, off }: Tone) =>
    `<path fill="${on}" d="${bubble(198, 124, 142, 1)}"/>` +
    line("M66 64L90 88 134 38", off, 16),
  question: ({ on, off }: Tone) =>
    `<path fill="${on}" d="${bubble(166, 126, 56, -1)}"/>` +
    line("M63 44C63 20 103 20 103 45C103 62 83 62 83 78", off, 13) +
    dot(83, 99, 8, off),
};
const talk: Record<Where, [keyof typeof says, ...Spot][]> = {
  card: [
    ["words", 40, 440, 1],
    ["typing", 668, 436, 1],
    ["yes", 762, 626, 1],
    ["question", 48, 668, 1],
  ],
  link: [
    ["words", 50, 292, 0.6],
    ["question", 254, 292, 0.68],
    ["yes", 398, 292, 0.68],
  ],
};
/* B: a roadmap. Bars that start later the lower they are, some with a milestone at the
   end, over the lines of the months. */
type Bar = readonly [row: number, from: number, to: number, milestone?: true];
const PLAN: Record<
  Where,
  { top: number; step: number; tall: number; months: number[]; bars: Bar[] }
> = {
  card: {
    top: 446,
    step: 92,
    tall: 54,
    months: [125, 250, 375, 500, 625, 750, 875],
    bars: [
      [0, -40, 176, true],
      [1, 62, 340],
      [2, 150, 350],
      [3, -40, 128],
      [0, 688, 850],
      [1, 738, 880, true],
      [2, 800, 1040],
      [3, 862, 1040],
    ],
  },
  link: {
    top: 288,
    step: 50,
    tall: 32,
    months: [50, 150, 250, 350, 450, 550, 650],
    bars: [
      [0, -20, 176, true],
      [1, 100, 350],
      [2, 250, 540],
      [0, 300, 450, true],
      [1, 400, 556],
    ],
  },
};
function plan(where: Where, field: string) {
  const { top, step, tall, months, bars } = PLAN[where];
  const tone = (part: number) => mix(field, INK, part);
  const end = where === "card" ? 1120 : 431;
  return (
    line(
      months.map((x) => `M${x} ${top - tall / 2}V${end + 9}`).join(""),
      tone(0.07),
      where === "card" ? 5 : 3,
    ) +
    bars
      .map(([row, from, to, milestone], i) => {
        const y = top + row * step;
        const r = tall * 0.62;
        return (
          plate(to - from, tall, tall / 2, tone(i % 2 ? 0.13 : 0.18), from, y) +
          (milestone
            ? `<path transform="translate(${to + tall * 1.05} ${y + tall / 2}) rotate(45)" fill="${tone(0.24)}" d="M${n(-r * 0.72)} ${n(-r)}H${n(r * 0.72)}Q${n(r)} ${n(-r)} ${n(r)} ${n(-r * 0.72)}V${n(r * 0.72)}Q${n(r)} ${n(r)} ${n(r * 0.72)} ${n(r)}H${n(-r * 0.72)}Q${n(-r)} ${n(r)} ${n(-r)} ${n(r * 0.72)}V${n(-r * 0.72)}Q${n(-r)} ${n(-r)} ${n(-r * 0.72)} ${n(-r)}Z"/>`
            : "")
        );
      })
      .join("")
  );
}
/* C: a trail map. Hills in steps, each step the points of its edges, lowest first, and a
   trail to a flag on the highest. */
const HILLS: Record<Where, string[][]> = {
  card: [
    [
      "-84 825 -85 900 -86 975 -85 1050 -45 1104 26 1128 100 1138 176 1135 250 1125 324 1113 399 1104 474 1098 549 1090 623 1077 698 1074 772 1085 846 1100 920 1106 994 1094 1061 1061 1081 994 1082 919 1082 844 1081 769 1081 694 1081 618 1081 543 1078 469 1017 425 944 409 870 415 798 439 733 475 672 519 613 566 553 612 485 633 423 591 365 544 304 500 237 465 165 447 90 451 22 481 -28 537 -50 608 -51 683 -51 758",
      "432 775 440 840 498 873 565 872 597 819 571 757 526 707 467 717",
    ],
    [
      "-60 937 -46 1009 13 1055 86 1071 161 1066 232 1041 290 993 301 921 301 846 331 777 363 708 364 634 322 572 263 525 193 496 118 493 50 523 7 584 -1 659 13 733 16 808 -24 871",
      "636 636 641 708 681 771 729 828 767 891 797 959 852 1008 923 1027 995 1012 1049 962 1066 891 1052 818 1044 744 1058 671 1069 598 1055 525 1006 471 935 450 861 456 792 482 730 523 676 574",
    ],
    [
      "48 600 45 672 71 739 113 799 177 822 240 787 290 734 313 666 289 599 233 552 164 531 94 545",
      "60 938 65 968 94 980 126 972 145 947 139 916 111 902 81 914",
      "696 613 688 684 726 745 783 791 845 829 901 876 952 865 966 794 994 726 1020 658 1030 586 1003 520 940 485 867 486 799 512 740 555",
    ],
    [
      "96 608 93 673 132 725 195 737 248 700 257 636 214 587 150 573",
      "732 626 740 696 794 743 864 760 930 733 974 676 994 606 970 540 904 513 833 527 772 566",
    ],
    ["768 631 791 695 857 717 922 689 957 628 940 562 873 544 808 573"],
  ],
  link: [
    [
      "-24 319 -11 363 25 395 67 418 112 436 158 449 206 458 253 463 302 463 350 459 397 452 444 441 490 428 536 413 583 402 631 396 679 397 727 400 775 402 823 404 871 403 919 398 966 386 1010 367 1048 338 1077 300 1080 252 1078 204 1049 167 1008 142 961 129 914 130 867 144 827 170 795 205 762 240 717 252 670 243 623 232 575 225 527 223 479 227 432 236 386 250 341 268 297 286 250 296 202 294 154 286 106 280 58 279 11 289",
    ],
    [
      "24 320 30 362 67 392 109 412 154 427 200 438 247 443 295 445 342 442 389 434 435 423 480 409 525 394 570 379 616 367 662 358 709 349 742 328 704 302 664 278 621 258 575 246 528 243 480 246 434 255 389 269 345 287 301 304 255 314 207 313 161 305 114 300 66 301",
      "792 315 810 342 859 352 908 352 957 342 1001 319 1032 282 1037 234 1010 193 966 172 916 171 871 191 839 228 818 273",
    ],
    [
      "60 334 79 374 121 397 167 413 214 423 262 428 310 429 358 424 405 415 452 402 497 387 542 369 587 351 627 326 616 285 572 265 525 259 477 261 430 271 384 286 340 305 295 322 247 330 199 327 152 320 104 318",
      "900 233 889 265 908 291 941 293 971 278 982 247 962 222 929 217",
    ],
    [
      "108 347 133 380 177 397 224 407 271 413 318 413 365 409 411 400 457 386 501 369 544 350 582 322 566 285 520 274 473 275 426 285 382 301 339 321 295 338 248 347 201 345 154 339",
    ],
    [
      "240 371 269 392 318 398 367 395 416 386 463 371 508 351 547 321 520 290 471 288 423 298 377 316 333 339 288 359",
    ],
  ],
};

/** A smooth closed line through points, "x y x y". */
function loop(points: string) {
  const flat = points.split(" ").map(Number);
  const p = Array.from({ length: flat.length / 2 }, (_, i) => [
    flat[2 * i],
    flat[2 * i + 1],
  ]);
  const get = (i: number) => p[(i + p.length) % p.length];
  return `M${p[0].join(" ")}${p
    .map((_, i) => {
      const [a, b, c, d] = [get(i - 1), get(i), get(i + 1), get(i + 2)];
      return `C${[
        b[0] + (c[0] - a[0]) / 6,
        b[1] + (c[1] - a[1]) / 6,
        c[0] - (d[0] - b[0]) / 6,
        c[1] - (d[1] - b[1]) / 6,
        c[0],
        c[1],
      ]
        .map(n)
        .join(" ")}`;
    })
    .join("")}Z`;
}
const TRAIL: Record<Where, [route: string, flag: Spot]> = {
  card: [
    "M60 1140C20 1010 170 930 100 800S150 640 300 700S640 860 740 770S760 660 820 650S872 630 872 606",
    [872, 602, 1],
  ],
  link: [
    "M-20 372C60 330 120 410 200 380S290 300 350 340 420 350 440 326",
    [440, 326, 0.62],
  ],
};
function trail(where: Where, field: string) {
  const tone = (part: number) => mix(field, INK, part);
  const mark = tone(0.34);
  const [route, [x, y, k]] = TRAIL[where];
  return (
    HILLS[where]
      .map(
        (level, i) =>
          `<path fill="${tone(0.03 + i * 0.022)}" stroke="${tone(0.17)}" stroke-width="${where === "card" ? 4 : 2.5}" d="${level.map(loop).join("")}"/>`,
      )
      .join("") +
    `<path d="${route}" ${ROUND} stroke="${mark}" stroke-width="${n(13 * k)}" stroke-dasharray="${n(0.1)} ${n(30 * k)}"/>` +
    at(
      x,
      y,
      k,
      dot(0, 0, 15, mark) +
        line("M0 0V-128", mark, 11) +
        `<path fill="${mark}" stroke="${mark}" stroke-width="9" stroke-linejoin="round" d="M4 -124C30 -140 52 -108 84 -122V-66C52 -52 30 -84 4 -68Z"/>`,
    )
  );
}

// ---------- product mind: sticky notes ----------
/* What is on each note, 150 across, cut out of it. No two alike. */
const notes = {
  wireframe: (c: string) =>
    line("M28 30H122V120H28zM28 54H122M66 54V120M84 76H106M84 96H98", c, 8),
  chart: (c: string) =>
    line("M30 28V120H124", c, 9) +
    line("M50 98L74 76 92 86 120 46M98 44H121V67", c, 9),
  question: (c: string) =>
    line("M52 54C52 24 100 24 99 55C98 76 75 74 75 96", c, 12) +
    dot(75, 118, 7.5, c),
  checklist: (c: string) =>
    [40, 76, 112]
      .map((y, i) =>
        i < 2
          ? line(
              `M28 ${y}L36 ${y + 8} 50 ${y - 8}M70 ${y}H${i ? 108 : 122}`,
              c,
              9,
            )
          : line(`M32 ${y - 7}H46V${y + 7}H32zM70 ${y}H116`, c, 9),
      )
      .join(""),
  funnel: (c: string) => line("M28 34H122L88 78V120L62 106V78z", c, 9),
  priorities: (c: string) =>
    line("M75 26V124M26 75H124", c, 8) +
    dot(101, 49, 11, c) +
    dot(50, 57, 7, c) +
    dot(94, 101, 7, c),
  overlap: (c: string) =>
    line("M56 45a30 30 0 1 0 .1 0zM94 45a30 30 0 1 0 .1 0z", c, 9),
  words: (c: string) => line("M30 56H120M30 86H88", c, 11),
};
const NOTES: Record<
  Where,
  [what: keyof typeof notes, x: number, y: number, turn: number][]
> = {
  /* The same four places on each side of him, turned the other way. */
  card: [
    ["wireframe", 36, 440, -5],
    ["question", 197, 541, 4],
    ["checklist", 36, 642, 3],
    ["overlap", 36, 844, -4],
    ["chart", 826, 440, 5],
    ["funnel", 665, 541, -4],
    ["priorities", 826, 642, -3],
    ["words", 826, 844, 4],
  ],
  /* Halfway between the title and the strip with his name. */
  link: [
    ["wireframe", 54, 243, -5],
    ["question", 184, 263, 4],
    ["chart", 314, 243, -3],
    ["funnel", 444, 263, 5],
  ],
};

// ---------- the résumé: a pattern of skills ----------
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
/** Rows a half step apart, like wrapping paper, every symbol whole. It leaves out what is
    over the title, the line and its years, and him. */
function pattern(where: Where, color: string) {
  const card = where === "card";
  const [columns, edge, top, rise, rows, size] = card
    ? [8, 66, 62, 99.5, 11, 58]
    : [11, 52, 38, 61, 7, 38];
  const step = (1000 - 2 * edge) / (columns - 1);
  const r = size * 0.62;
  /* What each symbol keeps out of: x from and to, y from and to. */
  const taken = card
    ? [
        [165, 835, 0, 350],
        [0, 180, 530, 660],
        [830, 1000, 530, 660],
        [345, 655, 555, 1120],
        [260, 740, 930, 1120],
        [185, 815, 1005, 1120],
      ]
    : [
        [0, 455, 0, 208],
        [0, 640, 264, 356],
        [715, 890, 122, 431],
        [632, 980, 340, 431],
      ];
  const clear = (x: number, y: number) =>
    taken.every(
      ([x0, x1, y0, y1]) =>
        x < x0 - r || x > x1 + r || y < y0 - r || y > y1 + r,
    ) &&
    /* On a card the line is part of a circle 700 around (500, 1130). */
    !(
      card &&
      x > 40 &&
      x < 960 &&
      Math.abs(Math.hypot(x - 500, y - 1130) - 700) < 34 + r
    );
  let drawn = "";
  let count = 0;
  for (let row = 0; row < rows; row++) {
    const odd = row % 2;
    for (let k = 0; k < columns - odd; k++) {
      const [x, y] = [edge + (k + odd / 2) * step, top + row * rise];
      if (!clear(x, y)) continue;
      drawn += `<path transform="translate(${n(x - size / 2)} ${n(y - size / 2)}) scale(${+(size / 24).toFixed(3)})" d="${skills[ORDER[count++ % 12]]}"/>`;
    }
  }
  return `<g ${ROUND} stroke="${color}" stroke-width="1.700">${drawn}</g>`;
}

// ---------- the puzzle maker ----------
/* A: a few seals, each whole. */
const SEALS: Record<Where, [across: number, at: [number, number][]]> = {
  card: [
    110,
    [
      [77, 470],
      [542, 470],
      [927, 470],
      [77, 1020],
    ],
  ],
  link: [
    80,
    [
      [90, 312],
      [273, 312],
      [456, 312],
    ],
  ],
};
/* B: the three shapes, loose. Which one, where, how big. */
const LOOSE: Record<Where, [number, number, number, number][]> = {
  card: [
    [0, 76, 446, 104],
    [2, 546, 460, 150],
    [1, 932, 470, 128],
    [1, 70, 640, 96],
    [2, 80, 940, 150],
    [0, 500, 640, 70],
    [0, 940, 700, 84],
    [1, 236, 1058, 104],
    [0, 412, 1060, 78],
  ],
  link: [
    [2, 96, 318, 92],
    [1, 206, 356, 74],
    [0, 296, 298, 58],
    [2, 396, 350, 78],
    [1, 500, 300, 88],
    [0, 566, 384, 50],
  ],
};
/* C: one long chain that runs around him, each arrow pointing at the next node. A node:
   its shape, which way it points, and its middle. */
const CHAIN: Record<
  Where,
  { across: number; nodes: [node: string, x: number, y: number][] }
> = {
  card: {
    across: 100,
    nodes: [
      ["Y3", 496, 1060],
      ["R3", 356, 1060],
      ["B3", 216, 1060],
      ["Y0", 76, 1060],
      ["B1", 76, 480],
      ["Y1", 542, 480],
      ["R2", 926, 480],
      ["B2", 926, 616],
    ],
  },
  link: {
    across: 104,
    nodes: [
      ["Y1", 102, 330],
      ["B1", 240, 330],
      ["R1", 378, 330],
      ["Y1", 516, 330],
    ],
  },
};
const SHAPES = "RBY";
function puzzle(
  where: Where,
  which: Letter,
  tone: (part: number) => string,
  field: string,
  uid: string,
) {
  if (which === "A") {
    const [across, seals] = SEALS[where];
    return `<defs><g id="seal${uid}" transform="scale(${+(across / 48).toFixed(3)})">${seal(tone(0.085), field)}</g></defs>${seals.map(([x, y]) => `<use href="#seal${uid}" x="${n(x - across / 2)}" y="${n(y - across / 2)}"/>`).join("")}`;
  }
  if (which === "B")
    return LOOSE[where]
      .map(([kind, x, y, across]) => shape(kind, x, y, across, tone(0.085)))
      .join("");
  const { across, nodes } = CHAIN[where];
  return nodes
    .map(([[kind, turns], x, y]) =>
      at(
        x - across / 2,
        y - across / 2,
        across / 100,
        node(SHAPES.indexOf(kind), +turns, tone(0.085), field),
      ),
    )
    .join("");
}

/** What is behind John, for the cards that have something. */
export function motif(
  id: ShareId,
  where: Where,
  field: string,
  look: Picks,
  uid = "",
) {
  const card = where === "card";
  const tone = (part: number) => mix(field, INK, part);
  const place = (spot: Spot, inner: string) => at(...spot, inner);
  switch (id) {
    case "dev": {
      const both = { on: tone(0.115), off: field };
      return STACK[where]
        .map(([piece, ...spot]) => place(spot, stack[piece](both)))
        .join("");
    }
    case "lead": {
      if (look.lead === "B") return plan(where, field);
      if (look.lead === "C") return trail(where, field);
      const both = { on: tone(0.14), off: field };
      return talk[where]
        .map(([what, ...spot]) => place(spot, says[what](both)))
        .join("");
    }
    case "product": {
      const k = (card ? 138 : 116) / 150;
      return NOTES[where]
        .map(
          ([what, x, y, turn]) =>
            `<g transform="translate(${x} ${y}) scale(${+k.toFixed(3)}) rotate(${turn} 75 75)">${plate(150, 150, 10, tone(0.115))}${notes[what](field)}</g>`,
        )
        .join("");
    }
    case "designer": {
      /* The dots of a design canvas: one even field under the title, edge to edge. */
      const [h, from, r] = card ? [1120, 410, 5.5] : [431, 228, 3.3];
      let dots = "";
      for (let y = 20; y < h; y += 60) {
        if (y - 6 < from) continue;
        for (let x = 20; x < 1000; x += 60) dots += dot(x, y, r, tone(0.16));
      }
      return dots;
    }
    case "puzzle":
      return puzzle(where, look.puzzle, tone, field, uid);
    case "resume":
      return pattern(where, tone(0.12));
    default:
      return "";
  }
}
