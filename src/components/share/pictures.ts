import { getImage } from "astro:assets";
import plank from "../../assets/drawings/title/coffee-shelf.webp";

/** The address of the shelf's drawing, `width` pixels wide. */
export const shelfPicture = async (width: number) =>
  (
    await getImage({
      src: plank,
      width: Math.min(plank.width, width),
      format: "webp",
    })
  ).src;
