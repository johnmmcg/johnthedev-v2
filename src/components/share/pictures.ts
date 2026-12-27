import { getImage } from "astro:assets";
import thumbDown from "../../assets/drawings/share/thumb-down.webp";
import thumbUp from "../../assets/drawings/share/thumb-up.webp";

export type Hand = { src: string; tall: number };
const hand = async (src: ImageMetadata): Promise<Hand> => ({
  src: (await getImage({ src, width: 520, format: "webp" })).src,
  tall: src.height / src.width,
});
/** His two hands on the product mind's back. */
export const hands = async () =>
  [await hand(thumbDown), await hand(thumbUp)] as const;
