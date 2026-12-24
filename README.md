# John the Dev

Here's my site 🙂 Currently using Astro, React, TailwindCSS, and Netlify 💫

Needs Node 24 and [bun](https://bun.sh): `bun install`, then `bun run dev`. Every push to `main` goes live.

## Where things live

- `src/data/site.ts` lists the six titles, the homepage sections in order, and the links. The header, menu and picker read it.
- `src/components/sections/<id>/` is one section of the homepage. The rules for filling one are at the top of `src/components/ui/Section.astro`.
- `src/components/title/scenes/` holds the six first screens. Their rules are at the top of `src/components/title/TitleScene.astro`, and `src/lib/scenes.ts` runs the script of the one on screen.
- `src/lib/title.ts` and `src/lib/sections.ts` own the two events pages can listen for, `title:change` and `section:change`.
- `src/styles/tokens.css` has every color, size and speed, for light and dark. Drawings go in `src/assets/drawings/` and on the page through `src/components/ui/Drawing.astro`.

[![Netlify Status](https://api.netlify.com/api/v1/badges/d3861aa0-3f95-4d9f-8dc0-49cf3bdd3cf3/deploy-status)](https://app.netlify.com/sites/moonlit-empanada-3d7c2c/deploys)

## Avataaar credit
Thanks to (Pablo Stanley)[https://twitter.com/pablostanley] and (Fang-Pen Lin)[https://twitter.com/fangpenlin] for the (Avataaar Project)[https://getavataaars.com/]

## Icon credits
Thanks to the following for their contributions to [The Noun Project](https://thenounproject.com/). Their icons were used in this project.
[Elizabeth Fuqua](https://thenounproject.com/southofbelmar/)
[ghufronagustian](https://thenounproject.com/ghufronagustian/)
[Syahbani Gondrong](https://thenounproject.com/syahbanigondrong77/)
[Fritz Duggan](https://thenounproject.com/fritz.duggan/)
[Ema Dimitrova](https://thenounproject.com/sesisesi/)