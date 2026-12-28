/* Draws the eight link pictures, public/the/<id>.png, 1200 by 630 at twice
   the pixels.
   Run it after changing a share card:  node scripts/link-pictures.mjs
   It runs the dev server on a port of its own, takes a picture of each
   /share/picture/<id> page (which only exists in dev), and stops the server. */
import { mkdir } from "node:fs/promises";
import { chromium } from "@playwright/test";
import { dev } from "astro";
import sharp from "sharp";

const ids = "dev lead product designer puzzle coffee resume ai".split(" ");

const server = await dev({ server: { port: 4519 }, logLevel: "error" });
const browser = await chromium.launch();
try {
  await mkdir("public/the", { recursive: true });
  const page = await browser.newPage({
    viewport: { width: 1200, height: 630 },
    deviceScaleFactor: 2,
  });
  for (const id of ids) {
    await page.goto(
      `http://localhost:${server.address.port}/share/picture/${id}`,
      { waitUntil: "networkidle" },
    );
    await page.evaluate(async () => {
      document.querySelector("astro-dev-toolbar")?.remove();
      await document.fonts.ready;
      await Promise.all([...document.images].map((image) => image.decode()));
    });
    /* A flat drawing needs few colors, and a short palette makes a small file. */
    const file = await sharp(await page.screenshot())
      .png({ palette: true, colors: 256, effort: 10 })
      .toFile(`public/the/${id}.png`);
    console.log(id, `${(file.size / 1024).toFixed(1)} KB`);
  }
} finally {
  await browser.close();
  await server.stop();
}
