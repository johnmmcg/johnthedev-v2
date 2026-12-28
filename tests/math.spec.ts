import type { Page } from "@playwright/test";
import { cardIds, cards, says } from "../src/data/mathematics";
import { arriveAt, expect, test } from "./site";

/* The deck of cards about unfurl: one that shows how the game works, then six facts. */

const deck = (page: Page) => page.locator("math-deck");
const front = (page: Page) => deck(page).locator("[data-card][data-current]");
const controls = (page: Page) => deck(page).locator("[data-for][data-current]");
const button = (page: Page, name: string) =>
  deck(page).getByRole("button", { name });

/** The deck starts once its script has loaded, so the first press is tried again. */
async function openCard(page: Page, id: (typeof cardIds)[number]) {
  const dot = button(page, `Card ${cardIds.indexOf(id) + 1} of`);
  await expect(async () => {
    await dot.click();
    await expect(dot).toHaveAttribute("aria-current", "true", { timeout: 500 });
  }).toPass();
  await expect(front(page)).toHaveCount(1);
}

test.beforeEach(async ({ page }) => arriveAt(page, "/#model-unfurl"));

test("the first card shows what one tap does, and ends in a win", async ({
  page,
}) => {
  await openCard(page, "how");
  await button(page, "Row 2, column 2, circle, pointing up").click();
  for (const step of cards.how.steps) {
    await expect(front(page).locator("[data-on]")).toHaveText(step);
  }
  await expect(controls(page).getByRole("status")).toHaveText(says.how.done);
  await expect(front(page).locator("[data-on]")).toHaveText(cards.how.caption);
  await expect(front(page).locator("[data-shape='0']")).toHaveCount(16);
});

test("anyone who knows the game can go straight to the facts", async ({
  page,
}) => {
  await openCard(page, "how");
  await button(page, "See the math").press("Enter");
  await expect(button(page, "Card 2 of")).toHaveAttribute(
    "aria-current",
    "true",
  );
  // The button is gone, and the keyboard is still in the deck.
  await expect(deck(page).locator("[data-deck]")).toBeFocused();
  await page.keyboard.press("ArrowLeft");
  await expect(button(page, "Card 1 of")).toHaveAttribute(
    "aria-current",
    "true",
  );
});

test("the math is on the back of each fact, and no card moves the page", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const height = () =>
    deck(page).evaluate((el: HTMLElement) => el.offsetHeight);
  await openCard(page, "how");
  const before = await height();
  await expect(controls(page).locator("[data-turn]")).toHaveCount(0);
  for (const id of cardIds.slice(1)) {
    await openCard(page, id);
    await expect(front(page).locator("math:visible")).toHaveCount(0);
    await controls(page).getByRole("button", { name: "Why it's true" }).click();
    await expect(front(page).locator("math").first()).toBeVisible();
    expect(await height()).toBe(before);
  }
});

test("on a phone, playing a board brings it clear of the tabs and the controls", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 664 });
  for (const [id, name] of [
    ["chain", "Play the chain"],
    ["hardest", "Show the 6"],
  ] as const) {
    await openCard(page, id);
    // The top of the card is under the site's bars, and the rest runs off the screen.
    await front(page).evaluate((card) => {
      const { top } = card.getBoundingClientRect();
      window.scrollBy({ top: top - 130, behavior: "instant" });
    });
    await controls(page).getByRole("button", { name }).click();
    await expect(async () => {
      const [strip, board, dock] = await Promise.all([
        page.locator("[data-strip]").boundingBox(),
        front(page).locator("[data-board]").boundingBox(),
        controls(page).boundingBox(),
      ]);
      expect(board!.y).toBeGreaterThanOrEqual(strip!.y + strip!.height);
      expect(board!.y + board!.height).toBeLessThanOrEqual(dock!.y);
      expect(dock!.y + dock!.height).toBeLessThanOrEqual(665);
    }).toPass();
  }
});

test("on a laptop, the controls never slide over the links under them", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 700 });
  await openCard(page, "how");
  const links = deck(page).locator(".links");
  for (let i = 0; i < 12; i++) {
    const [dock, under] = await Promise.all([
      controls(page).boundingBox(),
      links.boundingBox(),
    ]);
    expect(dock!.y + dock!.height).toBeLessThanOrEqual(under!.y + 1);
    await page.evaluate(() =>
      window.scrollBy({ top: 80, behavior: "instant" }),
    );
  }
});
