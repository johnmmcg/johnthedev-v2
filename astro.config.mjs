import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";

// https://astro.build/config
export default defineConfig({
  site: "https://www.johnthedev.com",
  trailingSlash: "never",
  // Old pages that people may still have a link to. The first eleven coffees each had one.
  redirects: {
    "/playground": "/",
    ...Object.fromEntries(
      Array.from({ length: 11 }, (_, i) => [
        `/coffee/${i + 1}`,
        `/coffee#c${i + 1}`,
      ]),
    ),
    "/coffee/7": "/coffee",
  },
  // Keep the spaces between inline elements that Astro 7 drops by default.
  compressHTML: true,
  build: { format: "file" },
  // The drawings are flat color with ink lines, so AVIF can go lower than WebP.
  image: {
    service: {
      entrypoint: "astro/assets/services/sharp",
      config: { avif: { quality: 55 }, webp: { quality: 75 } },
    },
  },
  // A share card's short address (/the/lead) sends you on, and /share/lead is a piece of
  // a page, so neither is one to find.
  integrations: [sitemap({ filter: (page) => !/\/(the|share)\//.test(page) })],
});
