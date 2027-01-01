/* The foil on a share card: a few things on each side that shine like a holographic sticker
   while the card leans, and are as they were drawn when it rests. What shines is white here
   and the rest is black, with a gray for a larger thing that keeps some of its own color.
   styles/share-card.css lays the foil through it as a mask, so black is made clear first:
   on an iPhone, a mask on something that moves only counts what is see-through.

   The title shines too, and needs no mask. */
import type { ShareId } from "../../data/share";
import { overHead, QUATREFOIL, staff } from "./art";
import { devFoil, productFoil } from "./back";
import { designerChecks, designerTiles } from "./designer";
import { motif } from "./front";
import type { Drawn } from "./pictures";
import { resumeFoil, resumeTiles } from "./resume";
import { sheetMusic } from "./score";
import { edgeFoil, frameFoil, lockupFoil, nameMark } from "./unfurl";

/** A square with foil of its own: x, y, width, and height on the back's picture, the four
    colors it runs through, and where in them it starts, 0 to 1. */
export type Tile = {
  at: [x: number, y: number, w: number, h: number];
  colors: string[];
  start: number;
};
/** One layer. `deep` is for what is drawn in ink, so it still reads. With `tiles`, the
    colors are theirs and not the rainbow. */
export type Foil = { mask: string; deep?: boolean; tiles?: Tile[] };

const foil = (w: number, h: number, inner: string, deep = false): Foil => ({
  mask: `url("data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none"><mask id="m" maskUnits="userSpaceOnUse" width="${w}" height="${h}">${inner}</mask><path fill="#fff" d="M0 0H${w}V${h}H0z" mask="url(#m)"/></svg>`,
  )}")`,
  deep,
});
const front = (inner: string, deep = false) => foil(1000, 1120, inner, deep);
const back = (inner: string, deep = false) => foil(840, 386, inner, deep);

/** What is cut out of the bubbles, windows, and notes, and not what it is cut from. */
const cutOut = (id: ShareId) => front(motif(id, "card", "#fff", () => "#000"));

const FRONTS: Partial<Record<ShareId, () => Foil>> = {
  lead: () => cutOut("lead"),
  dev: () => cutOut("dev"),
  product: () => cutOut("product"),
  designer: () => front(motif("designer", "card", "#000", () => "#fff")),
  resume: () => front(overHead(true)),
  puzzle: () => front(edgeFoil()),
  ai: () => front(staff(476, 26, 0, 1000, "#fff", 4), true),
};
/** Behind him. */
export const frontFoil = (id: ShareId) => FRONTS[id]?.();

/** On what he is holding: the mark on the dev's laptop, and unfurl's name on the phone, both
    where Art.astro draws them, in a box as big as the drawing. */
export const lidFoil = (w: number, h: number, across: number) =>
  foil(
    w,
    h,
    `<svg x="${0.4989 * w - across / 2}" y="${0.8129 * h - across / 2}" width="${across}" height="${across}" viewBox="2 2 44 44"><path fill="#fff" d="${QUATREFOIL}"/></svg>`,
  );
export const phoneFoil = (
  w: number,
  h: number,
  ...at: [x: number, y: number, w: number]
) => foil(w, h, nameMark(...at, "#fff"), true);

/** Over the picture on the back. */
export function backFoil(id: ShareId, { stripes }: Drawn): Foil[] {
  switch (id) {
    case "lead":
      return [{ mask: `url("${stripes}")` }];
    case "dev":
      return [back(devFoil())];
    case "product":
      return [back(productFoil())];
    case "designer":
      return [back(designerTiles()), back(designerChecks(), true)];
    case "resume":
      return [{ ...back(resumeFoil()), tiles: resumeTiles() }];
    case "puzzle":
      return [back(frameFoil()), back(lockupFoil(), true)];
    case "ai":
      return [back(sheetMusic(true), true)];
    default:
      return [];
  }
}
