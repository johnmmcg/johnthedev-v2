# John the Dev

Here's my site 🙂 Currently using Astro, plain CSS and TypeScript, Bun, and Netlify 💫

Needs Node 24 and [bun](https://bun.sh): `bun install`, then `bun run dev`. Every push to `main` goes live.

## Where things live

- `src/data/site.ts` lists the six titles, the homepage sections in order, and the links. The header, menu and picker read it.
- `src/components/sections/<id>/` is one section of the homepage. The rules for filling one are at the top of `src/components/ui/Section.astro`.
- `src/components/ui/Band.astro` is a section that opens in place: a claim, a picture, and a fold. `src/pages/index.astro` fills them.
- `src/middleware.ts` turns straight quotes curly at build time, so type them straight. Words a script writes later are typed curly.
- `src/components/title/scenes/` holds the six first screens. Their rules are at the top of `src/components/title/TitleScene.astro`, and `src/lib/scenes.ts` runs the script of the one on screen.
- `src/lib/title.ts` and `src/lib/sections.ts` own the two events pages can listen for, `title:change` and `section:change`.
- `src/styles/tokens.css` has every color, size and speed, for light and dark. Drawings go in `src/assets/drawings/` and on the page through `src/components/ui/Drawing.astro`.

[![Netlify Status](https://api.netlify.com/api/v1/badges/d3861aa0-3f95-4d9f-8dc0-49cf3bdd3cf3/deploy-status)](https://app.netlify.com/sites/moonlit-empanada-3d7c2c/deploys)

## Tests

[![Tests](https://github.com/johnmmcg/johnthedev-v2/actions/workflows/tests.yml/badge.svg?branch=main)](https://github.com/johnmmcg/johnthedev-v2/actions/workflows/tests.yml)

[Playwright](https://playwright.dev) opens the built site in Chromium and WebKit. It checks every page for errors, broken links, sideways scroll, and accessibility, and tries the title picker, the folds, the tabs, dark mode, and the résumé, down to its two printed pages. GitHub runs it on every push and pull request.

```sh
bunx playwright install chromium webkit # once
bun run build && bun run test
```

## Font credits

[Young Serif](https://github.com/google/fonts/tree/main/ofl/youngserif) and [Hanken Grotesk](https://github.com/google/fonts/tree/main/ofl/hankengrotesk), both under the SIL Open Font License. The word "dev" in the title is [IBM Plex Mono](https://github.com/google/fonts/tree/main/ofl/ibmplexmono), cut down to its letters, renamed, and under the same license. The license texts sit next to the files in `src/assets/fonts/`.

## Sound credits

The rubber duck's quacks are from [Mallard Duck Quack Flying Away](https://freesound.org/s/456770/) by WavJunction.com, released under CC0.
