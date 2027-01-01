import type { Page } from "@playwright/test";
import coffees from "../src/constants/coffees.json" with { type: "json" };
import { arriveAt, audit, expect, test } from "./site";

/* /coffee: the globe with its dial, and the index. */

const on = (page: Page) => page.locator("[data-name][data-on] h2");
const dial = (page: Page) => page.getByRole("slider");
const row = (page: Page, id: number) => page.locator(`coffee-index #c${id}`);
const rows = (page: Page) => page.locator("[data-row]:visible");
const search = (page: Page) => page.getByRole("searchbox");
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
    const id = Number(
      await page.locator("[data-name][data-on]").getAttribute("data-name"),
    );
    const { said } = coffees.find((c) => c.id === id)!;
    const notes = page.locator("[data-cup]:visible blockquote");
    await expect(notes).toHaveText(said ? [`“${said}”`] : []);
  }
  await expect(on(page)).toHaveText(first!);
  await expect(dial(page)).toHaveValue(start);

  await dial(page).fill("0");
  await button(page, previous).click();
  await expect(dial(page)).toHaveValue(String(coffees.length - 1));
});

test("a press anywhere on the dial goes to the coffee there, and a slide follows", async ({
  page,
}) => {
  await page.goto("/coffee");
  const box = (await page.locator("[data-scale]").boundingBox())!;
  const y = box.y + 4;
  await page.mouse.move(box.x + 1, y);
  await page.mouse.down();
  await expect(dial(page)).toHaveValue("0");
  await page.mouse.move(box.x + box.width / 2 + 2, y, { steps: 4 });
  await expect(dial(page)).toHaveValue(
    String(Math.round((coffees.length - 1) / 2)),
  );
  await page.mouse.move(box.x + box.width + 40, y + 60, { steps: 4 });
  await page.mouse.up();
  await expect(dial(page)).toHaveValue(String(coffees.length - 1));
  await page.mouse.move(box.x, y);
  await expect(dial(page)).toHaveValue(String(coffees.length - 1));

  await dial(page).focus();
  await page.keyboard.press("ArrowLeft");
  await expect(dial(page)).toHaveValue(String(coffees.length - 2));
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

test("a process and a variety say what they mean, one at a time", async ({
  page,
}) => {
  await page.goto("/coffee#c21");
  const brew = page.locator("[data-name][data-on] [data-means]").first();
  const [process, variety] = [
    brew.getByRole("button", { name: "Process: Washed" }),
    brew.getByRole("button", { name: "Variety: Ethiopian Landrace" }),
  ];
  await process.click();
  await expect(
    brew.getByText("The producer takes the fruit off"),
  ).toBeVisible();
  await variety.click();
  await expect(brew.getByText("The producer takes the fruit off")).toBeHidden();
  await expect(brew.getByText("Local varieties that farmers")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(brew.getByText("Local varieties that farmers")).toBeHidden();
  await expect(variety).toBeFocused();

  await process.click();
  await button(page, next).click();
  await expect(
    page.getByText("The producer takes the fruit off").locator("visible=true"),
  ).toHaveCount(0);
});

test("a coffee with no variety on its bag is a field blend, on the globe and in the index", async ({
  page,
}) => {
  const { id, producer } = coffees.find((coffee) => !("variety" in coffee))!;
  const says = "A mix of varieties that grew on the same farms";
  await page.goto(`/coffee#c${id}`);
  await expect(on(page)).toHaveText(producer);
  const brew = page
    .locator("[data-name][data-on] [data-means]")
    .first()
    .getByRole("button");
  await expect(brew).toHaveText(["Process: Washed", "Variety: Field Blend"]);
  await brew.last().click();
  await expect(page.getByText(says).locator("visible=true")).toHaveCount(1);
  await page.keyboard.press("Escape");

  await button(page, "Index").click();
  await search(page).fill("field blend");
  await expect(rows(page).locator("h3")).toHaveText([producer]);
  const inRow = row(page, id).locator(".brew").getByRole("button");
  await expect(inRow).toHaveText(["Process: Washed", "Variety: Field Blend"]);
  await search(page).fill("undefined");
  await expect(rows(page)).toHaveCount(0);
});

test("six tasting notes fill even rows, and the dial holds still under them", async ({
  page,
}) => {
  const { id } = coffees.find(({ notes }) => notes.length === 6)!;
  for (const [width, even] of [
    [320, [3, 3]],
    [390, [3, 3]],
    [768, [6]],
    [1024, [3, 3]],
    [1280, [6]],
  ] as const) {
    await page.setViewportSize({ width, height: 844 });
    await arriveAt(page, `/coffee#c${id}`);
    const tiles = page.locator("[data-name][data-on] .tastes li");
    await expect(tiles).toHaveCount(6);
    const { rows, clipped } = await tiles.evaluateAll((all) => {
      const tops = all.map((tile) =>
        Math.round(tile.getBoundingClientRect().top),
      );
      return {
        rows: [...new Set(tops)].map(
          (top) => tops.filter((other) => other === top).length,
        ),
        clipped: all
          .filter((tile) => tile.scrollWidth > tile.clientWidth)
          .map((tile) => tile.textContent!.trim()),
      };
    });
    expect(rows, `${width}`).toEqual(even);
    expect(clipped, `${width}`).toEqual([]);

    /* From the top of the page, since a click can scroll it. */
    const top = () =>
      page
        .locator(".scale")
        .evaluate((el) =>
          Math.round(el.getBoundingClientRect().top + window.scrollY),
        );
    const before = await top();
    await button(page, next).click();
    expect(await top(), `${width}`).toBe(before);
    await button(page, previous).click();
    await button(page, previous).click();
    expect(await top(), `${width}`).toBe(before);
  }
});

test("tasting notes say they are flavors it reminded John of, with sources", async ({
  page,
}) => {
  await page.goto("/coffee#c21");
  const tasted = page.locator("[data-name][data-on] h3");
  const words = tasted.getByText("not ingredients");
  await expect(words).toBeHidden();
  await tasted.getByRole("button", { name: "Tasting notes" }).click();
  await expect(words).toBeVisible();
  await expect(tasted.getByRole("link")).toHaveCount(3);
  await page.keyboard.press("Escape");
  await expect(words).toBeHidden();
});

test("the index is kept on a reload, after the dial has turned too", async ({
  page,
}) => {
  await page.goto("/coffee");
  await button(page, next).click();
  await expect(page).toHaveURL(/#c\d+$/);
  const shown = await on(page).textContent();
  await button(page, "Index").click();
  await expect(page).not.toHaveURL(/#/);
  await page.reload();
  await expect(button(page, "Index")).toHaveAttribute("aria-pressed", "true");
  await expect(row(page, 1)).toBeVisible();

  await button(page, "Globe").click();
  await expect(page).toHaveURL(/#c\d+$/);
  await button(page, next).click();
  await expect(on(page)).toHaveText(shown!);
  await button(page, "Index").click();
  /* The dial's own change to the address comes a moment later, and must not bring the
     coffee back into it. */
  await page.waitForTimeout(500);
  await expect(page).not.toHaveURL(/#/);
});

test("every coffee is under its country, by who grew it", async ({ page }) => {
  await page.goto("/coffee");
  await button(page, "Index").click();
  const groups = await page
    .locator("coffee-index section")
    .evaluateAll((sections) =>
      sections.map((section) => ({
        country: section.querySelector("h2")!.textContent!.trim(),
        growers: [...section.querySelectorAll("h3")].map((h3) =>
          h3.textContent!.trim().replaceAll("\u00a0", " "),
        ),
      })),
    );
  const names = groups.map(({ country }) => country);
  expect(names).toEqual(names.toSorted());
  for (const { country, growers } of groups) {
    expect(growers).toEqual(
      coffees
        .filter((coffee) => coffee.country === country)
        .map(({ producer }) => producer)
        .toSorted((a, b) => a.localeCompare(b, "en")),
    );
  }
  expect(groups.flatMap(({ growers }) => growers)).toHaveLength(coffees.length);
});

test("the search takes any words, in any order, without accents", async ({
  page,
}) => {
  await page.goto("/coffee");
  await button(page, "Index").click();
  const growers = (of: (coffee: (typeof coffees)[number]) => boolean) =>
    coffees
      .filter(of)
      .map(({ producer }) => producer)
      .sort();
  const found = async () =>
    (await rows(page).locator("h3").allTextContents())
      .map((name) => name.trim().replaceAll("\u00a0", " "))
      .sort();
  for (const [words, of] of [
    ["washed KENYA", (c) => c.country === "Kenya" && c.process === "Washed"],
    ["  jijon ", (c) => c.producer.includes("Jijón")],
    ["quindio", (c) => c.region === "Quindío"],
    ["murang'a", (c) => c.region === "Murang’a"],
    ["finca soledad", (c) => c.farm === "Finca Soledad"],
    ["sl-34", (c) => c.variety?.includes("SL34")],
    ["kenyan", (c) => c.country === "Kenya"],
    [
      "colombian washed",
      (c) => c.country === "Colombia" && /\bwashed\b/i.test(c.process),
    ],
    ["geisha honduras", (c) => c.country === "Honduras"],
    ["violet", (c) => c.notes.includes("Violet")],
    ["yeast", (c) => c.process === "Washed with Yeast"],
    ["demerara", (c) => c.notes.includes("Demerara Sugar")],
    ["peach jam", (c) => c.notes.includes("Peach Jam")],
    ["kumquat", (c) => c.notes.includes("Kumquat")],
    ["darjeeling", (c) => c.notes.includes("Darjeeling")],
    ["chiyu", (c) => c.name === "Chiyu"],
    ["chiriqui", (c) => c.region.includes("Chiriquí")],
    ["thankfully", (c) => c.roaster.name.startsWith("Thankfully")],
  ] as [string, (coffee: (typeof coffees)[number]) => boolean][]) {
    await search(page).fill(words);
    expect(await found(), words).toEqual(growers(of));
  }
  /* The last search was for a roaster, which a closed row doesn't show, so it says why. */
  await expect(rows(page).first().locator("[data-found]")).toBeVisible();
  await expect(page.locator("coffee-index [role=status]")).toHaveText(
    "Found in Ecuador and Kenya.",
  );
});

test("a search with no match says so, and the clear button brings all back", async ({
  page,
}) => {
  await page.goto("/coffee");
  await button(page, "Index").click();
  const clear = button(page, "Clear the search");
  await expect(clear).toBeHidden();
  await search(page).fill("decaf");
  await expect(rows(page)).toHaveCount(0);
  const none = page.locator("[data-none]");
  await expect(none).toContainText("“decaf”");
  await expect(page.locator("coffee-index [role=status]")).toContainText(
    "“decaf”",
  );
  await clear.click();
  await expect(rows(page)).toHaveCount(coffees.length);
  await expect(none).toBeHidden();
  await expect(clear).toBeHidden();
  await expect(search(page)).toBeFocused();
});

test("a row opens in place, and its words say what they mean", async ({
  page,
}) => {
  await page.goto("/coffee");
  await button(page, "Index").click();
  const { said, producer } = coffees.find(({ id }) => id === 21)!;
  const opener = row(page, 21).getByRole("button", { name: producer });
  const quote = row(page, 21).getByText(said!);
  await expect(quote).toBeHidden();
  await opener.click();
  await expect(opener).toHaveAttribute("aria-expanded", "true");
  await expect(quote).toBeVisible();
  await opener.click();
  await expect(quote).toBeHidden();

  await row(page, 21).getByRole("button", { name: "Process: Washed" }).click();
  await expect(
    row(page, 21).getByText("The producer takes the fruit off"),
  ).toBeVisible();
});

test("a row leads to the globe, and Back returns to the row", async ({
  page,
}) => {
  await page.goto("/coffee");
  await button(page, "Index").click();
  await search(page).fill("guji");
  await row(page, 21).locator("[data-more]").click();
  await row(page, 21).getByRole("link", { name: "on the globe" }).click();
  await expect(on(page)).toHaveText(producerOf(21));
  await expect(row(page, 21)).toBeHidden();
  await page.goBack();
  await expect(row(page, 21)).toBeInViewport();
  await expect(search(page)).toHaveValue("guji");
});

test("the marks on the dial are the color of the country on the globe", async ({
  page,
}) => {
  await page.goto("/coffee#c12");
  const colors = await page.evaluate(() => {
    const color = (element: Element, pseudo?: string) =>
      getComputedStyle(element, pseudo).backgroundColor;
    return [
      color(document.querySelector(".pin[data-on]")!, "::after"),
      color(document.querySelector(".ticks b")!),
      ...[...document.querySelectorAll(".ticks i[data-on]")].map((mark) =>
        color(mark),
      ),
    ];
  });
  const kenyan = coffees.filter(({ country }) => country === "Kenya");
  expect(colors).toHaveLength(kenyan.length + 2);
  expect(new Set(colors).size).toBe(1);
});

test("in high contrast the globe has land, marks and a chosen view", async ({
  page,
  browserName,
}) => {
  test.skip(browserName !== "chromium", "only Chromium can force its colors");
  await page.goto("/coffee");
  /* How many of the globe's points are the color of the text and of the background. */
  const drawn = () =>
    page.evaluate(() => {
      const canvas = document.querySelector<HTMLCanvasElement>(
        "[data-stage] canvas",
      )!;
      const { width, height } = canvas;
      const { data } = canvas
        .getContext("2d")!
        .getImageData(0, 0, width, height);
      let black = 0;
      let white = 0;
      for (let i = 0; i < data.length; i += 4) {
        if (data[i + 3] < 255) continue;
        const sum = data[i] + data[i + 1] + data[i + 2];
        if (sum < 30) black++;
        if (sum > 735) white++;
      }
      const all = data.length / 4;
      return { black: black / all, white: white / all };
    });
  expect((await drawn()).white).toBeLessThan(0.05);
  for (const [colorScheme, sea, land] of [
    ["light", "white", "black"],
    ["dark", "black", "white"],
  ] as const) {
    await page.emulateMedia({ forcedColors: "active", colorScheme });
    await expect
      .poll(async () => (await drawn())[sea], colorScheme)
      .toBeGreaterThan(0.4);
    expect((await drawn())[land], colorScheme).toBeGreaterThan(0.01);
    const fill = (locator: ReturnType<Page["locator"]>) =>
      locator.evaluate((element) => getComputedStyle(element).backgroundColor);
    expect(await fill(button(page, "Globe"))).not.toBe(
      await fill(button(page, "Index")),
    );
    const mark = await fill(page.locator(".ticks i").first());
    expect(mark).toBe(land === "black" ? "rgb(0, 0, 0)" : "rgb(255, 255, 255)");
  }
});

test("with text twice as large nothing runs off the side, and the title is clear of the switch", async ({
  playwright,
  browserName,
  baseURL,
}) => {
  test.skip(
    browserName !== "chromium",
    "only Chromium takes a text size at launch",
  );
  const browser = await playwright.chromium.launch({
    args: ["--blink-settings=defaultFontSize=32"],
  });
  const page = await browser.newPage({
    baseURL,
    viewport: { width: 390, height: 844 },
  });
  await page.goto("/coffee");
  expect(
    await page.evaluate(
      () => getComputedStyle(document.documentElement).fontSize,
    ),
  ).toBe("32px");
  const spare = () =>
    page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
  expect(await spare()).toBeLessThanOrEqual(0);
  await button(page, "Index").click();
  expect(await spare()).toBeLessThanOrEqual(0);
  const title = (await page.locator("h1").boundingBox())!;
  const views = (await page
    .getByRole("group", { name: "Show the coffees as" })
    .boundingBox())!;
  expect(
    views.y >= title.y + title.height - 1 ||
      views.x >= title.x + title.width - 1,
  ).toBe(true);
  await browser.close();
});

test("a coffee's old page leads to it on the globe", async ({ page }) => {
  await page.goto("/coffee/5");
  await expect(page).toHaveURL(/\/coffee\/?#c5$/);
  await expect(on(page)).toHaveText(producerOf(5));
});

test.describe("without script", () => {
  test.use({ javaScriptEnabled: false });
  test("the index is all there is, with every row open", async ({ page }) => {
    await page.goto("/coffee");
    await expect(rows(page)).toHaveCount(coffees.length);
    await expect(row(page, 21).getByText("Knocked my socks off")).toBeVisible();
    await expect(
      row(page, 21).getByRole("heading", { name: producerOf(21) }),
    ).toBeVisible();
    await expect(page.locator("[data-globe]")).toBeHidden();
    await expect(search(page)).toBeHidden();
    await expect(
      row(page, 21).getByRole("link", { name: "on the globe" }),
    ).toBeHidden();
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
      await page
        .locator("[data-name][data-on] [data-means] button")
        .first()
        .click();
      await audit(page, "/coffee#c21, what washed means");
      await button(page, "Index").click();
      await audit(page, "/coffee, the index");
      await row(page, 21).locator("[data-more]").click();
      await row(page, 21).locator("[data-means] button").first().click();
      await audit(page, "/coffee, a row open");
      await search(page).fill("decaf");
      await audit(page, "/coffee, nothing found");
    });
  });
}

test("with the browser's storage blocked, the globe and the index still switch", async ({
  page,
}) => {
  await page.addInitScript(() => {
    for (const name of ["localStorage", "sessionStorage"])
      Object.defineProperty(window, name, {
        get() {
          throw new DOMException("blocked", "SecurityError");
        },
      });
  });
  await page.goto("/coffee");
  const globe = page.locator("[data-view='globe']");
  const index = page.locator("[data-view='index']");
  await expect(globe).toBeVisible();
  await expect(index).toBeHidden();
  await page.getByRole("button", { name: "Index" }).click();
  await expect(index).toBeVisible();
  await expect(globe).toBeHidden();
});

test("on a phone a tap on the mark at either end of the dial goes to that coffee", async ({
  browser,
  baseURL,
}) => {
  const page = await browser.newPage({
    baseURL,
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
  });
  await page.goto("/coffee");
  const dial = page.locator("[data-globe] input");
  const marks = page.locator(".ticks i");
  const last = (await marks.count()) - 1;
  for (const at of [0, last]) {
    await dial.fill("10");
    const { x, y, width, height } = (await marks.nth(at).boundingBox())!;
    await page.touchscreen.tap(x + width / 2, y + height / 2);
    await expect(dial).toHaveValue(String(at));
  }
  await page.close();
});

test("the way back goes to the coffee card on the homepage", async ({
  page,
}) => {
  await page.goto("/coffee");
  await page.getByRole("link", { name: "John the coffee nerd" }).click();
  await expect(page).toHaveURL("/#coffee");
  await expect(page.locator("#coffee")).toBeInViewport();
});
