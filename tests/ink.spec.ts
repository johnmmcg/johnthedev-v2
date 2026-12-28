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

/** The first thing drawn around him. */
const around = (page: Page) =>
  page
    .locator(
      "[data-first-screen] [data-ink-set]:visible [data-ink-after]:visible",
    )
    .first();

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

test("what is around him comes after his ink", async ({ page }) => {
  const letGo = await hold(page);
  await page.goto("/?t=dev", { waitUntil: "domcontentloaded" });
  await expect(first(page)).toHaveAttribute("data-sketched", "");
  await expect(around(page)).toHaveCSS("opacity", "0");
  await page.waitForTimeout(900);
  letGo();
  await expect.poll(() => inking(page)).toBe(true);
  await expect(around(page)).toHaveCSS("opacity", "1");
  // Its parts wait their turn, then are left with nothing on them.
  const moves = () =>
    around(page).evaluate(
      (part) =>
        part
          .getAnimations({ subtree: true })
          .filter(
            (move) => (move.effect as KeyframeEffect).getTiming().delay! >= 860,
          ).length,
    );
  expect(await moves()).toBeGreaterThan(0);
  await expect.poll(moves).toBe(0);
});

test("a drawing that never comes leaves its sketch, and what is around it", async ({
  page,
}) => {
  await page.route("**/*.{avif,webp}", (route) => route.abort());
  await page.goto("/?t=dev", { waitUntil: "domcontentloaded" });
  await expect(first(page)).toHaveAttribute("data-sketched", "still");
  await expect(around(page)).toHaveCSS("opacity", "1");
});

test("with reduced motion it is just there", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const letGo = await hold(page);
  await page.goto("/?t=dev", { waitUntil: "domcontentloaded" });
  await expect(around(page)).toHaveCSS("opacity", "1");
  await page.waitForTimeout(900);
  letGo();
  await expect(first(page)).not.toHaveAttribute("data-sketched");
  expect(await inking(page)).toBe(false);
});

test("the commit graph fills in from the top of the first column to the last square", async ({
  page,
}) => {
  await page.goto("/?t=dev");
  const starts = await page
    .locator("[data-graph] i")
    .evaluateAll((squares) =>
      squares.map((square) =>
        parseFloat(getComputedStyle(square).animationDelay),
      ),
    );
  expect(starts).toHaveLength(95);
  expect(starts).toEqual(starts.toSorted((a, b) => a - b));
  expect(new Set(starts).size).toBe(95);
  await expect(page.locator("[data-graph] i").last()).toHaveCSS("opacity", "1");
});
