/* The foil on a share card: one thing on each side that shines like a holographic sticker
   while the card leans, and is as it was drawn when it rests. What shines is white here and
   the rest is black, and styles/share-card.css lays the foil through it as a mask.

   In front it is what is behind him. On the back it is one part of the picture. */
import type { ShareId } from "../../data/share";
import { blacked, overHead, staff } from "./art";
import { devFoil, productFoil } from "./back";
import { designerFoil } from "./designer";
import { motif } from "./front";
import type { Drawn } from "./pictures";
import { resumeFoil } from "./resume";
import { sheetMusic } from "./score";
import { lockupFoil } from "./unfurl";

const url = (w: number, h: number, inner: string) =>
  `url("data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none">${inner}</svg>`,
  )}")`;

/** The front's, over what is behind him. Anything a shade darker than the card shines. */
export const frontFoil = (id: ShareId) =>
  url(
    1000,
    1120,
    id === "ai"
      ? staff(476, 26, 0, 1000, "#fff", 4)
      : motif(id, "card", "#000", (part) => (part > 0.05 ? "#fff" : "#000")) +
          (id === "resume" ? blacked(overHead()) : ""),
  );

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
