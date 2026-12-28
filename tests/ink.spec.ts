import type { Page } from "@playwright/test";
import { expect, test } from "./site";

/* A drawing that keeps you waiting is a pencil sketch until it lands, then gets its ink. */

const first = (page: Page) =>
  page.locator("[data-first-screen] img[data-drawing]:visible").first();
/** Holds every drawing back until it is let go. */
async function hold(page: Page) {
  let letGo = () => {};
  const gate = new Promise<void>((done) => (letGo = done));
  await page.route("**/*.{avif,webp}", async (route) => {
    await gate;
    await route.continue().catch(() => {});
  });
  return letGo;
}
const inking = (page: Page) =>
  first(page).evaluate((image) =>
    image
      .getAnimations()
      .some((move) =>
        (move.effect as KeyframeEffect)
          .getKeyframes()
          .some((frame) => "maskPosition" in frame),
      ),
  );

test("a drawing you wait for is a sketch, then gets its ink, then is plain", async ({
  page,
}) => {
  const letGo = await hold(page);
  await page.goto("/?t=dev", { waitUntil: "domcontentloaded" });
  await expect(first(page)).toHaveAttribute("data-sketched", "");
  await page.waitForTimeout(900);
  letGo();
  await expect.poll(() => inking(page)).toBe(true);
  await expect(first(page)).not.toHaveAttribute("data-sketched");
  await expect(first(page)).toHaveCSS("mask-image", "none");
});

test("with reduced motion it is just there", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const letGo = await hold(page);
  await page.goto("/?t=dev", { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(900);
  letGo();
  await expect(first(page)).not.toHaveAttribute("data-sketched");
  expect(await inking(page)).toBe(false);
});
