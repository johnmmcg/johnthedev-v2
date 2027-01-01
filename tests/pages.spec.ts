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

for (const theme of ["light", "dark"] as const) {
  test(`tabbing through every page shows where you are in ${theme}`, async ({
    page,
    context,
    browserName,
  }) => {
    test.skip(browserName !== "chromium", "Safari's Tab key skips links");
    test.setTimeout(240_000);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.addInitScript(
      (value) => localStorage.setItem("theme", value),
      theme,
    );
    const lab = await context.newPage();
    await page.bringToFront();

    /* The screen with the ring and without it, and how far apart the two are. */
    const ring = async (within: string) => {
      const { clip } = (await page.evaluate(focused, within))!;
      const shot = async () =>
        (await page.screenshot({ clip })).toString("base64");
      const drawn = await shot();
      const style = await page.addStyleTag({
        content:
          "*, ::before, ::after { outline-color: transparent !important }",
      });
      const bare = await shot();
      await style.evaluate((el) => (el as HTMLElement).remove());
      return lab.evaluate(ringContrast, [drawn, bare]);
    };

    /* Tabs until focus leaves `within`. At each stop focus has to be on something you can
       see, with a ring that stands out 3 to 1 from what is behind it. */
    const walk = async (where: string, within: string) => {
      let stops = 0;
      for (; stops < 250; stops++) {
        await page.keyboard.press("Tab");
        const at = await page.evaluate(focused, within);
        if (!at) break;
        expect.soft(at.seen, `${where}: "${at.name}" can be seen`).toBe(true);
        // Asked again if it fails, since the page may still be scrolling to it.
        await expect
          .configure({ soft: true })
          .poll(() => ring(within), {
            message: `${where}: the ring on "${at.name}"`,
            timeout: 3000,
          })
          .toBeGreaterThanOrEqual(3);
      }
      expect(stops, `stops in ${where}`).toBeGreaterThan(0);
      expect(stops, `a way out of ${where}`).toBeLessThan(250);
    };

    for (const address of pages) {
      await page.goto(address);
      await walk(address, "body");
    }
    await page.goto("/");
    for (const fold of await folds(page).all()) {
      const id = `#${await fold.getAttribute("id")}`;
      const opener = await openerOf(fold);
      await opener.click();
      await expect(fold).toBeVisible();
      await opener.focus();
      await walk(id, id);
    }
  });
}

/** What has focus, and the part of the screen its ring is in. Null outside `within`. */
function focused(within: string) {
  const el = document.activeElement;
  if (!el || el === document.body || !el.closest(within)) return null;
  const box = el.getBoundingClientRect();
  const room = 60;
  const x = Math.min(Math.max(0, box.left - room), innerWidth - room);
  const y = Math.min(Math.max(0, box.top - room), innerHeight - room);
  return {
    name:
      el.getAttribute("aria-label") ||
      el.textContent?.trim().replace(/\s+/g, " ").slice(0, 40) ||
      el.outerHTML.slice(0, 80),
    seen: el.checkVisibility({ visibilityProperty: true }),
    clip: {
      x,
      y,
      width: Math.max(room, Math.min(innerWidth, box.right + room) - x),
      height: Math.max(room, Math.min(innerHeight, box.bottom + room) - y),
    },
  };
}

/** How far the ring stands out from the same picture without it. 1 is no ring at all. */
async function ringContrast(pictures: string[]) {
  const [ring, bare] = await Promise.all(
    pictures.map(async (png) => {
      const image = new Image();
      image.src = `data:image/png;base64,${png}`;
      await image.decode();
      const { width, height } = image;
      const pen = new OffscreenCanvas(width, height).getContext("2d")!;
      pen.drawImage(image, 0, 0);
      return pen.getImageData(0, 0, width, height).data;
    }),
  );
  const light = (data: Uint8ClampedArray, i: number) => {
    const [r, g, b] = [...data.slice(i, i + 3)].map((c) => {
      const v = c / 255;
      return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b + 0.05;
  };
  const found: number[] = [];
  for (let i = 0; i < ring.length; i += 4) {
    if (
      ring[i] === bare[i] &&
      ring[i + 1] === bare[i + 1] &&
      ring[i + 2] === bare[i + 2]
    )
      continue;
    const [a, b] = [light(ring, i), light(bare, i)];
    found.push(Math.max(a, b) / Math.min(a, b));
  }
  // The middle one, since a curve's soft edge is fainter than the ring.
  return found.sort((a, b) => a - b)[found.length >> 1] ?? 1;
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
