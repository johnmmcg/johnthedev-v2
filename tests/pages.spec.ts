import type { Page } from "@playwright/test";
import {
  audit,
  expect,
  folds,
  groups,
  openerOf,
  pages,
  seeAll,
  test,
} from "./site";

for (const [group, addresses] of groups) {
  test(`${group} loads clean and fits at 1440, 390, and 320`, async ({
    page,
  }) => {
    const problems: string[] = [];
    page.on("pageerror", (error) => problems.push(String(error)));
    page.on("console", (message) => {
      if (message.type() === "error") problems.push(message.text());
    });
    page.on("response", (response) => {
      if (response.status() >= 400)
        problems.push(`${response.status()} ${response.url()}`);
    });

    for (const address of addresses) {
      problems.length = 0;
      await page.setViewportSize({ width: 1440, height: 900 });
      const response = await page.goto(address);
      expect.soft(response!.ok(), `${address} answers`).toBe(true);
      await expect.soft(page).toHaveTitle(/\S/);
      await expect.soft(page.locator("h1")).toHaveCount(1);
      for (const width of [1440, 390, 320]) {
        await page.setViewportSize({ width, height: 800 });
        await seeAll(page);
        expect.soft(await sideways(page), `${address} at ${width}`).toBe(0);
      }
      expect.soft(problems, `errors on ${address}`).toEqual([]);
    }
  });
}

/** How many pixels the page can really be scrolled to the side. */
const sideways = (page: Page) =>
  page.evaluate(() => {
    window.scrollTo({ left: 9999, behavior: "instant" });
    const { scrollX } = window;
    window.scrollTo({ left: 0, behavior: "instant" });
    return scrollX;
  });

/* What someone gets who sets their browser's text to double size, or one and a half. Only
   Chromium lets a test set it. */
for (const [width, size] of [
  [390, 32],
  [320, 24],
]) {
  test(`text at ${size}px wraps to a ${width}px phone`, async ({
    page,
    browserName,
  }) => {
    test.skip(browserName !== "chromium", "needs Chromium's font settings");
    const settings = await page.context().newCDPSession(page);
    await settings.send("Page.enable");
    await settings.send("Page.setFontSizes", {
      fontSizes: { standard: size, fixed: size },
    });
    await page.setViewportSize({ width, height: 800 });
    for (const address of ["/", "/resume", "/license", "/principles", "/404"]) {
      await page.goto(address);
      expect(
        await page.evaluate(
          () => getComputedStyle(document.documentElement).fontSize,
        ),
      ).toBe(`${size}px`);
      await seeAll(page);
      expect.soft(await sideways(page), address).toBe(0);
    }
    await page.goto("/");
    for (const fold of await folds(page).all()) {
      const opener = await openerOf(fold);
      await opener.click();
      await expect(fold).toBeVisible();
      const name = await fold.getAttribute("id");
      expect.soft(await sideways(page), `${name} open`).toBe(0);
    }
  });
}

test("on a phone the footer's links are 44px to a fingertip", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto("/");
  for (const link of await page.locator("footer a").all()) {
    await link.scrollIntoViewIfNeeded();
    const tall = await link.evaluate((el) => {
      const { left, width, top, height } = el.getBoundingClientRect();
      const [x, y] = [left + width / 2, top + height / 2];
      const hit = (at: number) => el.contains(document.elementFromPoint(x, at));
      let [from, to] = [y, y];
      while (hit(from - 0.5)) from -= 0.5;
      while (hit(to + 0.5)) to += 0.5;
      return to - from;
    });
    expect
      .soft(tall, (await link.textContent())!.trim())
      .toBeGreaterThanOrEqual(43);
  }
});

test("every link inside the site leads somewhere", async ({
  page,
  request,
}) => {
  const links = new Map<string, string>();
  const ids = new Map<string, Set<string>>();
  for (const address of pages) {
    await page.goto(address);
    const found = await page.evaluate(() => ({
      ids: [...document.querySelectorAll("[id]")].map((el) => el.id),
      links: [...document.querySelectorAll<HTMLAnchorElement>("a[href]")]
        .filter(
          (a) =>
            a.origin === location.origin ||
            /^(www\.)?johnthedev\.com$/.test(a.hostname),
        )
        .map((a) => a.pathname + a.hash),
    }));
    ids.set(address, new Set(found.ids));
    for (const link of found.links) links.set(link, address);
  }
  expect(links.size).toBeGreaterThan(pages.length);

  for (const [link, from] of links) {
    const [path, hash] = link.split("#");
    if (!ids.has(path)) {
      const response = await request.get(path);
      expect.soft(response.status(), `${link}, linked from ${from}`).toBe(200);
    } else if (hash && hash !== "top") {
      // "#top" is the top of any page, with or without that id.
      const known = ids.get(path)!.has(decodeURIComponent(hash));
      expect.soft(known, `${link}, linked from ${from}`).toBe(true);
    }
  }
});

test("an unknown address gets the 404 page, with a way home", async ({
  page,
}) => {
  const response = await page.goto("/no-such-page");
  expect(response!.status()).toBe(404);
  await page.locator("main a[href='/'], header a[href='/']").first().click();
  await expect(page).toHaveURL("/");
});

for (const theme of ["light", "dark"]) {
  test.describe(() => {
    test.skip(
      ({ browserName }) => browserName !== "chromium",
      "axe reads the same page in every browser, so one is enough",
    );
    // Without motion nothing is measured halfway through a fade.
    test.use({ contextOptions: { reducedMotion: "reduce" } });
    test.beforeEach(({ page }) =>
      page.addInitScript(
        (value) => localStorage.setItem("theme", value),
        theme,
      ),
    );

    test(`every page passes axe in ${theme}`, async ({ page }) => {
      for (const address of pages) {
        await page.goto(address);
        await seeAll(page);
        await audit(page, address);
      }
    });

    // Axe skips what is folded up, so this opens each part and looks again.
    test(`what opens on the homepage passes axe in ${theme}`, async ({
      page,
    }) => {
      await page.goto("/");
      const all = await folds(page).all();
      expect(all.length).toBeGreaterThan(0);
      for (const fold of all) {
        const id = await fold.getAttribute("id");
        await (await openerOf(fold)).click();
        await expect(fold).toBeVisible();
        await audit(page, `#${id}`, `#${id}`);
        const tabs = await fold.getByRole("tab").all();
        for (const tab of tabs.slice(1)) {
          await tab.click();
          const panel = `#${await tab.getAttribute("aria-controls")}`;
          await audit(page, panel, panel);
        }
        for (const step of await fold
          .locator("conductor-demo [data-step]")
          .all()) {
          await expect(step).toBeVisible();
          await audit(page, "the real run", "conductor-demo");
          await fold.locator("conductor-demo [data-main]").click();
        }
      }
    });
  });
}

test("in high contrast what is chosen looks chosen, and the résumé's chart shows", async ({
  page,
  browserName,
}) => {
  test.skip(browserName !== "chromium", "needs Chromium's forced colors");
  await page.emulateMedia({ forcedColors: "active", colorScheme: "dark" });
  const fill = (selector: string) =>
    page
      .locator(selector)
      .first()
      .evaluate((el) => getComputedStyle(el).backgroundColor);
  await page.goto("/");
  for (const [chosen, other] of [
    ["input:checked + .card", "input:not(:checked) + .card"],
    ['.tab[aria-selected="true"]', '.tab[aria-selected="false"]'],
    [
      "[data-pager] [aria-current] i",
      "[data-pager] .dots button:not([aria-current]) i",
    ],
    [".answers .pick", ".answers li:not(.pick)"],
    [".chip:has(:checked)", ".chip:not(:has(:checked))"],
    [".page:has(:checked)", ".page:not(:has(:checked))"],
  ]) {
    expect.soft(await fill(chosen), chosen).not.toBe(await fill(other));
  }
  // What is off reads as off, and what says it only with a fill keeps its colors.
  const style = (selector: string, name: string) =>
    page
      .locator(selector)
      .first()
      .evaluate(
        (el, name) => getComputedStyle(el).getPropertyValue(name),
        name,
      );
  expect
    .soft(await style('[data-pager] [aria-disabled="true"]', "color"))
    .not.toBe(await style("[data-pager] [data-next]", "color"));
  for (const own of ["[data-board]", ".switch"]) {
    expect.soft(await style(own, "forced-color-adjust"), own).toBe("none");
  }
  // Shadows are dropped here, so a card's edge has to be a border.
  const edge = await page
    .locator(".raised")
    .first()
    .evaluate((el) => getComputedStyle(el).borderTopWidth);
  expect(parseFloat(edge), "a card's edge").toBeGreaterThan(0);
  await page.goto("/resume");
  const [paper, dot] = [await fill("body"), await fill(".line span")];
  expect(dot).not.toBe(paper);
});

test("with large text the title is clear of the way back and the menu, and the menu fits", async ({
  page,
  browserName,
}) => {
  test.skip(browserName !== "chromium", "needs Chromium's font settings");
  const settings = await page.context().newCDPSession(page);
  await settings.send("Page.enable");
  for (const [width, size] of [
    [320, 24],
    [390, 24],
    [390, 32],
  ]) {
    await settings.send("Page.setFontSizes", {
      fontSizes: { standard: size, fixed: size },
    });
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/principles");
    const box = async (selector: string) =>
      (await page.locator(selector).first().boundingBox())!;
    const [title, back, menu] = [
      await box("h1"),
      await box("[data-leave]"),
      await box("[data-menu-button] summary"),
    ];
    const apart = (a: typeof title, b: typeof title) =>
      a.x + a.width <= b.x ||
      b.x + b.width <= a.x ||
      a.y + a.height <= b.y ||
      b.y + b.height <= a.y;
    expect.soft(apart(title, back), `${width}/${size} way back`).toBe(true);
    expect.soft(apart(title, menu), `${width}/${size} menu`).toBe(true);
    await page.locator("[data-menu-button] summary").click();
    const list = await box("[data-menu-button] ul");
    expect.soft(list.x, `${width}/${size} list`).toBeGreaterThanOrEqual(0);
    expect
      .soft(list.x + list.width, `${width}/${size} list`)
      .toBeLessThanOrEqual(width);
  }
});
