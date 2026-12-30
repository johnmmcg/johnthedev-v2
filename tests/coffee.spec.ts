import type { Page } from "@playwright/test";
import coffees from "../src/constants/coffees.json" with { type: "json" };
import { arriveAt, audit, expect, test } from "./site";

/* /coffee: the globe with its dial, and the index. */

const on = (page: Page) => page.locator("[data-name][data-on] h2");
const dial = (page: Page) => page.getByRole("slider");
const card = (page: Page, id: number) => page.locator(`[data-cards] > #c${id}`);
const button = (page: Page, name: string) =>
  page.getByRole("button", { name, exact: true });
const next = "Next coffee, to the east";
const previous = "Previous coffee, to the west";
const producerOf = (id: number) => coffees.find((c) => c.id === id)!.producer;

test("the dial goes through every coffee and around again", async ({
  page,
}) => {
  await page.goto("/coffee");
  const first = await on(page).textContent();
  const start = await dial(page).inputValue();
  for (let i = 0; i < coffees.length; i++) {
    await button(page, next).click();
    await expect(on(page)).toHaveCount(1);
    await expect(page.locator("[data-cup]:visible")).toHaveCount(1);
  }
  await expect(on(page)).toHaveText(first!);
  await expect(dial(page)).toHaveValue(start);

  await dial(page).fill("0");
  await button(page, previous).click();
  await expect(dial(page)).toHaveValue(String(coffees.length - 1));
});

test("the address follows the dial, and opens the coffee in it", async ({
  page,
}) => {
  await page.goto("/coffee");
  await button(page, next).click();
  await expect(page).toHaveURL(/#c\d+$/);
  const id = Number(page.url().match(/\d+$/)![0]);
  await expect(on(page)).toHaveText(producerOf(id));

  await arriveAt(page, "/coffee#c21");
  await expect(on(page)).toHaveText(producerOf(21));
});

test("a drag turns the globe to another coffee", async ({ page }) => {
  await page.goto("/coffee");
  const before = await dial(page).inputValue();
  const stage = (await page.locator("[data-stage]").boundingBox())!;
  const y = stage.y + stage.height / 2;
  await page.mouse.move(stage.x + stage.width * 0.7, y);
  await page.mouse.down();
  await page.mouse.move(stage.x + stage.width * 0.3, y, { steps: 12 });
  await page.mouse.up();
  await expect(dial(page)).not.toHaveValue(before);
});

test("the globe says what its lit band is, and Escape puts that away", async ({
  page,
}) => {
  await page.goto("/coffee");
  const about = page.getByText("The lit band is the coffee belt");
  await expect(about).toBeHidden();
  await page.locator("[data-globe] summary").click();
  await expect(about).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(about).toBeHidden();
});

test("the index is kept on a reload, and sorts", async ({ page }) => {
  await page.goto("/coffee");
  await button(page, "Index").click();
  await expect(card(page, 1)).toBeVisible();
  await page.reload();
  await expect(button(page, "Index")).toHaveAttribute("aria-pressed", "true");

  await page.locator("fieldset label", { hasText: "Producer" }).click();
  const names = await page.locator("[data-cards] h2").allTextContents();
  expect(names).toHaveLength(coffees.length);
  expect(names).toEqual(names.toSorted((a, b) => a.localeCompare(b)));
});

test("a place in the index goes to the globe, and Back returns to the card", async ({
  page,
}) => {
  await page.goto("/coffee");
  await button(page, "Index").click();
  await card(page, 21).getByRole("link", { name: "on the globe" }).click();
  await expect(on(page)).toHaveText(producerOf(21));
  await expect(card(page, 21)).toBeHidden();
  await page.goBack();
  await expect(card(page, 21)).toBeInViewport();
});

test("a coffee's old page leads to it on the globe", async ({ page }) => {
  await page.goto("/coffee/5");
  await expect(page).toHaveURL(/\/coffee\/?#c5$/);
  await expect(on(page)).toHaveText(producerOf(5));
});

test.describe("without script", () => {
  test.use({ javaScriptEnabled: false });
  test("the index is all there is", async ({ page }) => {
    await page.goto("/coffee");
    await expect(card(page, 1)).toBeVisible();
    await expect(page.locator("[data-globe]")).toBeHidden();
    await expect(page.locator("fieldset")).toBeHidden();
  });
});

for (const theme of ["light", "dark"]) {
  test.describe(() => {
    test.skip(
      ({ browserName }) => browserName !== "chromium",
      "axe reads the same page in every browser, so one is enough",
    );
    test.use({ contextOptions: { reducedMotion: "reduce" } });
    test(`the index and an open note pass axe in ${theme}`, async ({
      page,
    }) => {
      await page.addInitScript(
        (value) => localStorage.setItem("theme", value),
        theme,
      );
      await page.goto("/coffee#c21");
      await page.locator("[data-globe] summary").click();
      await audit(page, "/coffee#c21");
      await button(page, "Index").click();
      await audit(page, "/coffee, the index");
    });
  });
}
