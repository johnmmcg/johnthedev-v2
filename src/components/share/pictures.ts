import { getImage } from "astro:assets";
import aeropress from "../../assets/drawings/title/coffee-aeropress.webp";
import kalita from "../../assets/drawings/title/coffee-kalita.webp";
import press from "../../assets/drawings/title/coffee-press.webp";
import plank from "../../assets/drawings/title/coffee-shelf.webp";
import v60 from "../../assets/drawings/title/coffee-v60.webp";
import type { ShelfPictures } from "./art";

/** The brewers and their shelf, `scale` times the size they are drawn at on a card. */
export async function shelfPictures(scale = 1): Promise<ShelfPictures> {
  const at = async (src: ImageMetadata, width: number) =>
    (
      await getImage({
        src,
        width: Math.min(src.width, Math.round(width * scale)),
        format: "webp",
      })
    ).src;
  return {
    press: await at(press, 150),
    v60: await at(v60, 170),
    kalita: await at(kalita, 170),
    aeropress: await at(aeropress, 120),
    shelf: await at(plank, 560),
  };
}
