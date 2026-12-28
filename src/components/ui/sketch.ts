import type { ImageMetadata } from "astro";

const at = "../../assets/sketches/";
const files = import.meta.glob<string>("../../assets/sketches/**/*.svg", {
  query: "?url&no-inline",
  import: "default",
  eager: true,
});
const drawn = import.meta.glob<string>("../../assets/sketches/**/*.svg", {
  query: "?raw",
  import: "default",
  eager: true,
});

const pathOf = (src: ImageMetadata) => {
  const { fsPath } = src as ImageMetadata & { fsPath: string };
  return at + fsPath.split("/drawings/")[1].replace(/\.\w+$/, ".svg");
};

/** Where a drawing's pencil sketch is, if it has one (scripts/sketches.py). */
export const sketchOf = (src: ImageMetadata): string | undefined =>
  files[pathOf(src)];

/** The same sketch as a data URL, for a drawing that can't wait for a second file. */
export function sketchInline(src: ImageMetadata): string | undefined {
  const svg = drawn[pathOf(src)];
  if (!svg) return;
  const text = svg.trim().replaceAll('"', "'").replaceAll("#", "%23");
  return `data:image/svg+xml,${text.replaceAll("<", "%3C").replaceAll(">", "%3E")}`;
}
