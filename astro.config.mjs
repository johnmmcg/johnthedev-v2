import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";

// https://astro.build/config
export default defineConfig({
  site: "https://www.johnthedev.com",
  trailingSlash: "never",
  // An old page that people may still have a link to.
  redirects: { "/playground": "/" },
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
  // The three plans for a new homepage are for John to compare, not for search.
  integrations: [
    sitemap({ filter: (page) => !page.includes("/skills-options") }),
  ],
});
