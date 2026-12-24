/* The unfurl game lets only these two addresses put it in a frame. Anywhere else (a
   deploy preview, localhost) the frame would come up empty, so the puzzle section shows
   its still picture there instead. This is the one place to ask.

   To see the real frame before a release, open https://www.johnthedev.com in Playwright
   and answer it from dist/ with page.route(). It has to be https on the usual port, so
   pointing the name at a local http server is not enough. */
const ORIGINS = ["https://www.johnthedev.com", "https://johnthedev.com"];

export function canFrameGame(origin: string = location.origin) {
  return ORIGINS.includes(origin);
}
