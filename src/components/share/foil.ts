/* The foil on a share card: a few small things on each side that shine like a holographic
   sticker while the card leans, and are as they were drawn when it rests. What shines is
   white here and the rest is black, and styles/share-card.css lays the foil through it as a
   mask. Only small things: a plate, a note, or a whole pattern in foil is too much.

   In front it is part of what is behind him, and the title, which needs no mask. On the
   back it is part of the picture. */
import type { ShareId } from "../../data/share";
import { blacked, overHead, staff } from "./art";
import { devFoil, productFoil } from "./back";
import { designerFoil } from "./designer";
import { motif } from "./front";
import type { Drawn } from "./pictures";
import { resumeFoil } from "./resume";
import { sheetMusic } from "./score";
import { cardFoil, lockupFoil } from "./unfurl";

const url = (w: number, h: number, inner: string) =>
  `url("data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none">${inner}</svg>`,
  )}")`;

/** What is cut out of the bubbles, windows, and notes, and not what it is cut from. */
const cutOut = (id: ShareId) => motif(id, "card", "#fff", () => "#000");
/** All of what is behind him, for the two where that is already small. */
const drawnThin = (id: ShareId) => motif(id, "card", "#000", () => "#fff");
const FRONTS: Partial<Record<ShareId, () => string>> = {
  lead: () => cutOut("lead"),
  dev: () => cutOut("dev"),
  product: () => cutOut("product"),
  designer: () => drawnThin("designer"),
  resume: () => drawnThin("resume") + blacked(overHead()),
  puzzle: cardFoil,
  ai: () => staff(476, 26, 0, 1000, "#fff", 4),
};
/** The front's, over what is behind him. */
export const frontFoil = (id: ShareId) => url(1000, 1120, FRONTS[id]?.() ?? "");

const BACKS: Partial<Record<ShareId, () => string>> = {
  dev: devFoil,
  product: productFoil,
  designer: designerFoil,
  puzzle: lockupFoil,
  resume: resumeFoil,
  ai: () => sheetMusic(true),
};
/** The back's, over its picture. */
export const backFoil = (id: ShareId, { stripes }: Drawn) =>
  id === "lead" ? `url("${stripes}")` : url(840, 386, BACKS[id]?.() ?? "");
