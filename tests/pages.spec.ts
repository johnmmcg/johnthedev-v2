import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";
import { expect, folds, groups, openerOf, pages, seeAll, test } from "./site";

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

async function audit(page: Page, name: string, part?: string) {
  const axe = new AxeBuilder({ page });
  if (part) axe.include(part);
  const { violations } = await axe.analyze();
  const found = violations.flatMap(({ id, nodes }) =>
    nodes.map((node) => `${id} at ${node.target}: ${node.failureSummary}`),
  );
  expect.soft(found, name).toEqual([]);
}
