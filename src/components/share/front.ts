/* What is behind John on the front of a share card and on a link picture: one quiet thing
   in a shade of the card's own color, laid out for each shape. Each keeps clear of the
   title and of his face, and none of them moves. */
import type { ShareId } from "../../data/share";
import { dot, INK, line, mix, plate, type Where } from "./art";
import { beans } from "./coffee";
import { canvas } from "./designer";
import { devFront } from "./dev";
import { leadFront } from "./lead";
import { pattern } from "./resume";
import { cardBack } from "./unfurl";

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

/** What is behind John, for the cards that have something. `tone` is a color for each part
    of the way to ink, and foil.ts gives its own. */
export function motif(
  id: ShareId,
  where: Where,
  field: string,
  tone = (part: number) => mix(field, INK, part),
) {
  const card = where === "card";
  switch (id) {
    case "dev":
      return devFront(where, { on: tone(0.115), off: field });
    case "lead":
      return leadFront(where, { on: tone(0.14), off: field });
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
      /* The dots of a design canvas: one even field, edge to edge. */
      const [h, r] = card ? [1120, 5.5] : [431, 3.3];
      let dots = "";
      for (let y = 20; y < h; y += 60) {
        for (let x = 20; x < 1000; x += 60) {
          /* A link picture's screens have the canvas to themselves. */
          if (!card && y > 250 && x > 50 && x < 490) continue;
          dots += dot(x, y, r, tone(0.16));
        }
      }
      return dots + canvas(where, tone, field);
    }
    case "puzzle":
      return cardBack(where, tone);
    case "coffee":
      return card ? "" : beans(1000, 431, tone);
    case "resume":
      return pattern(where, tone(0.12));
    default:
      return "";
  }
}
