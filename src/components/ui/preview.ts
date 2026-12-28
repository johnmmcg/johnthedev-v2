import type { ImageMetadata } from "astro";
import sharp from "sharp";

const made = new Map<string, Promise<string>>();

/** A drawing at 20 pixels wide, as a data URL of about 400 bytes. */
export function preview(src: ImageMetadata): Promise<string> {
  const { fsPath } = src as ImageMetadata & { fsPath: string };
  let url = made.get(fsPath);
  if (!url) {
    url = sharp(fsPath)
      .resize(20)
      .webp({ quality: 20, alphaQuality: 20, effort: 6 })
      .toBuffer()
      .then((file) => `data:image/webp;base64,${file.toString("base64")}`);
    made.set(fsPath, url);
  }
  return url;
}
