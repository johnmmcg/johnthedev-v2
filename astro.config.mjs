import { defineConfig } from "astro/config";
import react from "@astrojs/react";
import sitemap from "@astrojs/sitemap";

// https://astro.build/config
export default defineConfig({
  site: "https://www.johnthedev.com",
  trailingSlash: "never",
  // Keep the spaces between inline elements that Astro 7 drops by default.
  compressHTML: true,
  build: { format: "file" },
  integrations: [react(), sitemap()],
});
