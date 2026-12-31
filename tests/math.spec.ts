import type { Page } from "@playwright/test";
import { cardIds, cards, says } from "../src/data/mathematics";
import { arriveAt, expect, test } from "./site";

/* The deck of cards about unfurl: one that shows how the game works, then six facts. */

const deck = (page: Page) => page.locator("math-deck");
const front = (page: Page) => deck(page).locator("[data-card][data-current]");
const controls = (page: Page) => deck(page).locator("[data-for][data-current]");
const button = (page: Page, name: string) =>
  deck(page).getByRole("button", { name });

const cover = (page: Page) =>
  page.getByRole("button", { name: "Play with the cards" });

/** On a phone the deck is under a cover, and opens over the whole screen. */
async function openDeck(page: Page) {
  await expect(async () => {
    await cover(page).click();
    await expect(deck(page).getByRole("dialog")).toBeVisible({ timeout: 500 });
  }).toPass();
}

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

for (const [width, height] of [
  [1280, 800],
  [390, 664],
] as const) {
  test(`the math is on the back of each fact, and no card changes the deck's size, ${width} wide`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height });
    if (width < 600) await openDeck(page);
    const tall = () =>
      deck(page)
        .locator("[data-deck]")
        .evaluate((el: HTMLElement) => el.offsetHeight);
    await openCard(page, "how");
    const before = await tall();
    await expect(controls(page).locator("[data-turn]")).toHaveCount(0);
    for (const id of cardIds.slice(1)) {
      await openCard(page, id);
      await expect(front(page).locator("math:visible")).toHaveCount(0);
      await controls(page)
        .getByRole("button", { name: "Why it’s true" })
        .click();
      await expect(front(page).locator("math").first()).toBeVisible();
      expect(await tall()).toBe(before);
    }
  });
}

test("on a phone, each card and its controls fit on the screen together", async ({
  page,
}) => {
  for (const [width, height] of [
    [390, 664],
    [375, 667],
  ]) {
    await page.setViewportSize({ width, height });
    await arriveAt(page, "/#model-unfurl");
    await openDeck(page);
    for (const id of cardIds) {
      await openCard(page, id);
      await expect(async () => {
        const [card, dock] = await Promise.all([
          front(page).boundingBox(),
          controls(page).boundingBox(),
        ]);
        expect(card!.y).toBeGreaterThanOrEqual(0);
        expect(card!.y + card!.height).toBeLessThanOrEqual(dock!.y + 1);
        expect(dock!.y + dock!.height).toBeLessThanOrEqual(height);
      }).toPass();
    }
  }
});

test("on a phone, closing the deck puts you back where you were", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 664 });
  await cover(page).scrollIntoViewIfNeeded();
  await openDeck(page);
  const before = await page.evaluate(() => window.scrollY);
  await openCard(page, "chain");
  await deck(page).locator("[data-sheet] [data-close]").click();
  await expect(deck(page).locator("[data-sheet]")).toBeHidden();
  await expect(cover(page)).toBeFocused();
  expect(await page.evaluate(() => window.scrollY)).toBe(before);
});

test("on a phone, Back closes the deck and stays on the page", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 664 });
  await openDeck(page);
  await page.goBack();
  await expect(deck(page).locator("[data-sheet]")).toBeHidden();
  await expect(cover(page)).toBeInViewport();
  expect(new URL(page.url()).hash).toBe("#model-unfurl");
});

test("a card asked to turn while the deck is moving turns once it stops", async ({
  page,
}) => {
  await openCard(page, "how");
  // Both in one go, so the second always comes while the first is still moving.
  await deck(page).evaluate((el) => {
    el.querySelector<HTMLElement>('[aria-label^="Card 2 of"]')!.click();
    el.querySelector<HTMLElement>("[data-current] [data-turn]")!.click();
  });
  await expect(front(page)).toHaveCount(1);
  await expect(front(page)).toHaveAttribute("data-card", cardIds[1]);
  await expect(front(page)).toHaveAttribute("data-turned", "");
});

test("turned over midway, a chain waits, then runs to its end", async ({
  page,
}) => {
  await openCard(page, "chain");
  await controls(page).locator("[data-press=play]").click();
  const count = controls(page).locator("[data-count]");
  await expect(count).not.toHaveText("0");
  const turn = controls(page).locator("[data-turn]");
  await turn.click();
  await page.waitForTimeout(400);
  const held = await count.textContent();
  await page.waitForTimeout(1200);
  await expect(count).toHaveText(held!, { timeout: 1 });
  await turn.click();
  await expect(controls(page).getByRole("status")).toHaveText(says.chain.done, {
    timeout: 30_000,
  });
});

test("on a laptop, the controls never slide over the links under them", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 700 });
  await openCard(page, "how");
  const links = deck(page).locator(".panel .links");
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

test("every quick press of the arrow counts", async ({ page }) => {
  await openCard(page, "how");
  await deck(page)
    .locator("[data-next]")
    .evaluate((next: HTMLElement) => {
      next.click();
      setTimeout(() => next.click(), 150);
      setTimeout(() => next.click(), 300);
    });
  await expect(button(page, "Card 4 of")).toHaveAttribute(
    "aria-current",
    "true",
  );
  await expect(front(page)).toHaveCount(1);
  await expect(front(page)).toHaveAttribute("data-card", cardIds[3]);
});

test("a card asked for and turned while another is moving does both", async ({
  page,
}) => {
  await openCard(page, "how");
  await deck(page)
    .locator("[data-next]")
    .evaluate((next: HTMLElement) => {
      next.click();
      next.click();
      setTimeout(
        () =>
          document
            .querySelector<HTMLElement>(
              "math-deck [data-for][data-current] [data-turn]",
            )!
            .click(),
        100,
      );
    });
  await expect(button(page, "Card 3 of")).toHaveAttribute(
    "aria-current",
    "true",
  );
  await expect(front(page)).toHaveCount(1);
  await expect(front(page)).toHaveAttribute("data-card", cardIds[2]);
  await expect(front(page)).toHaveAttribute("data-turned", "");
});
