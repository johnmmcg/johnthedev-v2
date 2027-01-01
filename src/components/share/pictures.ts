import { getImage } from "astro:assets";
import pointing from "../../assets/drawings/share/pointing.webp";
import stripes from "../../assets/drawings/share/pointing-foil.webp";
import thumbDown from "../../assets/drawings/share/thumb-down.webp";
import thumbUp from "../../assets/drawings/share/thumb-up.webp";

export type Hand = { src: string; tall: number };
const hand = async (src: ImageMetadata): Promise<Hand> => ({
  src: (await getImage({ src, width: 520, format: "webp" })).src,
  tall: src.height / src.width,
});
/** The drawings on the backs: his two hands on the product mind's, and three people's arms
    on the lead's. */
export const drawn = async () => ({
  hands: [await hand(thumbDown), await hand(thumbUp)] as const,
  pointing: (await getImage({ src: pointing, width: 1260, format: "webp" }))
    .src,
  /* The stripes on two of the sleeves, and clear around them (foil.ts). */
  stripes: stripes.src,
});
export type Drawn = Awaited<ReturnType<typeof drawn>>;
