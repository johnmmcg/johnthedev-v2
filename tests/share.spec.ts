import type { Locator, Page } from "@playwright/test";
import {
  cardIds,
  shareCard,
  shareIds,
  sharePicture,
  shareLabel,
  shareTitle,
  shareUrl,
  type ShareId,
} from "../src/data/share";
import { titleNames } from "../src/data/site";
import { arriveAt, audit, expect, folds, openerOf, test } from "./site";

/* The share cards: the dialog a Share button opens, and each card's short address. */

const sheet = (page: Page) => page.locator("dialog[open]");
const side = (page: Page, which: "front" | "back") =>
  sheet(page).locator(`[data-share-side=${which}]`);
const inSheet = (page: Page, name: string) =>
  sheet(page).getByRole("button", { name, exact: true });

/** The dialog's script loads on the first press, so that press is tried again. */
async function open(page: Page, button: Locator, id: ShareId) {
  await button.scrollIntoViewIfNeeded();
  await expect(async () => {
    if (!(await sheet(page).isVisible())) await button.click({ timeout: 1000 });
    await expect(sheet(page)).toBeVisible({ timeout: 1000 });
  }).toPass();
  await expect(sheet(page)).toHaveAttribute("data-share-sheet", id);
  await expect(sheet(page)).toHaveAccessibleName(shareLabel(shareCard(id)));
}

async function expectClosed(page: Page, opener: Locator) {
  await expect(sheet(page)).toHaveCount(0);
  await expect(opener).toBeFocused();
}

test.describe("the dialog", () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(navigator, "clipboard", {
        configurable: true,
        value: {
          writeText: async (text: string) => {
            document.documentElement.dataset.copied = text;
          },
        },
      });
    });
    await page.goto("/");
  });

  test("on a phone, a long drag down closes it and a short one doesn't", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 780 });
    await page.goto("/");
    const button = page.locator("[data-first-screen] [data-share]");
    await open(page, button, "dev");
    const panel = sheet(page).locator("[data-share-panel]");
    const drag = async (down: number) => {
      const { x, y, width } = (await panel.boundingBox())!;
      await page.mouse.move(x + width / 2, y + 60);
      await page.mouse.down();
      for (let step = 1; step <= 10; step++) {
        await page.mouse.move(x + width / 2, y + 60 + (down * step) / 10);
        await page.waitForTimeout(30);
      }
      await page.mouse.up();
    };
    await drag(60);
    await expect(panel).toHaveCSS("translate", "none");
    await expect(side(page, "back")).toHaveJSProperty("inert", true);
    await drag(320);
    await expectClosed(page, button);
  });

  test("Share opens the card of the place it is in", async ({ page }) => {
    const first = page.locator("[data-first-screen] [data-share]");
    const places: [ShareId, () => Promise<Locator> | Locator][] = [
      ["dev", () => first],
      ["resume", () => page.locator("#resume [data-share]")],
    ];
    // The rest have theirs at the end of what they tell.
    for (const id of cardIds.filter((id) => id !== "resume")) {
      places.push([
        id,
        async () => {
          const button = page.locator(`[data-share=${id}]`);
          const fold = folds(page).filter({ has: button });
          await (await openerOf(fold)).click();
          return button;
        },
      ]);
    }
    for (const [id, find] of places) {
      const button = await find();
      await open(page, button, id);
      await expect(sheet(page).locator("[data-share-copy]")).toHaveAttribute(
        "data-share-copy",
        shareUrl(id),
      );
      await inSheet(page, "Close").click();
      await expectClosed(page, button);
    }

    // On the first screen it shares the John that is picked.
    await page.getByRole("radio", { name: titleNames.lead }).click();
    await expect(first).toHaveAccessibleName("Share John the lead");
    await open(page, first, "lead");
  });

  test("the coffee nerd has no card, only his picture", async ({ page }) => {
    await expect(page.locator("[data-share=coffee]")).toHaveCount(0);
    const first = page.locator("[data-first-screen] [data-share]");
    await page.getByRole("radio", { name: titleNames.coffee }).click();
    await expect(first).toHaveAccessibleName("Share John the coffee nerd");
    await open(page, first, "coffee");
    await expect(sheet(page).locator("[data-share-card]")).toHaveCount(0);
    await expect(sheet(page).locator("[data-share-turn]")).toHaveCount(0);
    const picture = sheet(page).getByRole("img");
    await expect(picture).toBeVisible();
    await expect(picture).toHaveAttribute("src", sharePicture("coffee"));
    await inSheet(page, "Copy link").click();
    await expect(page.locator("html")).toHaveAttribute(
      "data-copied",
      shareUrl("coffee"),
    );
    await auditSheet(page, "coffee");
    await page.keyboard.press("Escape");
    await expectClosed(page, first);
  });

  test("a side of the card never shows its mirror image as it turns", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await open(page, page.locator("[data-first-screen] [data-share]"), "dev");
    for (const up of ["back", "front"] as const) {
      /* How wide each side that can be seen is, all the way through the turn. Under zero
         it would be mirrored. */
      const widths = await sheet(page).evaluate((dialog) => {
        dialog.querySelector<HTMLElement>("[data-share-turn]")!.click();
        const sides = [...dialog.querySelectorAll("[data-share-side]")];
        return sides.flatMap((side) => {
          const [move] = side.getAnimations();
          move.pause();
          return Array.from({ length: 64 }, (_, i) => {
            move.currentTime = i * 10;
            const { transform, visibility } = getComputedStyle(side);
            return visibility === "visible" ? new DOMMatrix(transform).a : 0;
          });
        });
      });
      expect(Math.min(...widths)).toBeGreaterThan(-0.001);
      expect(Math.max(...widths)).toBe(1);
      await sheet(page).evaluate((dialog) => {
        const parts = "[data-share-side], [data-share-shade]";
        for (const part of dialog.querySelectorAll(parts))
          part.getAnimations().forEach((move) => move.finish());
      });
      await expect(side(page, up)).toHaveJSProperty("inert", false);
    }
  });

  test("a second press while the card turns turns it back", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await open(page, page.locator("[data-first-screen] [data-share]"), "dev");
    await sheet(page).evaluate((dialog) => {
      const turn = dialog.querySelector<HTMLElement>("[data-share-turn]")!;
      turn.click();
      turn.click();
    });
    /* Asked with poll(): toHaveJSProperty() here crashes the Firefox that Playwright
       ships, and a plain question doesn't. */
    const up = () =>
      side(page, "front").evaluate((el) =>
        (el as HTMLElement).inert ? "back" : "front",
      );
    expect(await up()).toBe("back");
    await expect.poll(up).toBe("front");
  });

  test("its foil shows while the card leans, and not at rest", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await open(page, page.locator("[data-first-screen] [data-share]"), "dev");
    // The mark on the laptop, which is over the drawing and not behind it.
    const foil = side(page, "front").locator(".sc-foil").last();
    await page.mouse.move(2, 2);
    await expect(foil).toHaveCSS("opacity", "0");
    const box = (await side(page, "front").boundingBox())!;
    await page.mouse.move(box.x + box.width * 0.8, box.y + box.height * 0.2);
    await expect(foil).toHaveCSS("opacity", "0.8");
    await page.mouse.move(2, 2);
    await expect(foil).toHaveCSS("opacity", "0");
  });

  test("the card tips on its own as it opens, to show its foil", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    const share = page.locator("[data-first-screen] [data-share]");
    /** The most it leans each way, from the press until it has been still a while. */
    const lean = async () => {
      await page.evaluate(() => {
        const seen: number[] = [];
        Object.assign(window, { seen });
        const read = () => {
          const card = document.querySelector<HTMLElement>("[data-share-lean]");
          seen.push(Number(card?.style.getPropertyValue("--lean-x") ?? 0));
          requestAnimationFrame(read);
        };
        read();
      });
      await open(page, share, "dev");
      await page.waitForTimeout(3600);
      const seen = await page.evaluate(
        () => (window as unknown as { seen: number[] }).seen,
      );
      return [Math.min(...seen), Math.max(...seen), seen.at(-1)!];
    };
    const [left, right, end] = await lean();
    // It goes further than this, but a slow machine can miss the furthest frame.
    expect(left).toBeLessThan(-0.3);
    expect(right).toBeGreaterThan(0.3);
    expect(end).toBeCloseTo(0, 2);

    await page.reload();
    await page.emulateMedia({ reducedMotion: "reduce" });
    expect(await lean()).toEqual([0, 0, 0]);
  });

  test("the card turns over, and its code grows and shrinks", async ({
    page,
  }) => {
    await page.getByRole("radio", { name: titleNames.lead }).click();
    await open(page, page.locator("[data-first-screen] [data-share]"), "lead");
    const turn = sheet(page).locator("[data-share-turn]");
    const code = sheet(page).getByRole("button", { name: "Make the code" });
    await expect(side(page, "back")).toHaveAttribute("inert");
    await expect(side(page, "front")).not.toHaveAttribute("inert");

    await turn.click();
    await expect(turn).toHaveText("Back to the front");
    await expect(side(page, "front")).toHaveAttribute("inert");
    await expect(side(page, "back")).not.toHaveAttribute("inert");

    await settled(page);
    const width = async () => (await code.boundingBox())!.width;
    const small = await width();
    await code.click();
    await expect(code).toHaveAttribute("aria-pressed", "true");
    await expect.poll(width).toBeGreaterThan(small * 2);
    await code.click();
    await expect(code).toHaveAttribute("aria-pressed", "false");
    await expect.poll(width).toBeCloseTo(small, 0);

    // A press on the card turns it too, once the last turn is over.
    await expect(async () => {
      await sheet(page)
        .locator("[data-share-card]")
        .click({ position: { x: 24, y: 24 } });
      await expect(turn).toHaveText("Turn it over", { timeout: 500 });
    }).toPass();
    await expect(side(page, "back")).toHaveAttribute("inert");
  });

  test("Copy link copies the card's own address, and says so", async ({
    page,
  }) => {
    await open(page, page.locator("#resume [data-share]"), "resume");
    await inSheet(page, "Copy link").click();
    await expect(sheet(page).getByRole("status")).toHaveText("Copied");
    // The button keeps a name while it says so.
    await expect(sheet(page).locator("[data-share-copy]")).toHaveAccessibleName(
      "Copied",
    );
    await expect(page.locator("html")).toHaveAttribute(
      "data-copied",
      shareUrl("resume"),
    );
    await expect(sheet(page).getByRole("status")).toHaveText("");
    await expect(
      sheet(page).getByRole("link", { name: "Save picture" }),
    ).toHaveAttribute("href", sharePicture("resume"));
  });

  test("a copy that fails says so on the button", async ({ page }) => {
    await open(page, page.locator("#resume [data-share]"), "resume");
    await page.evaluate(() => {
      navigator.clipboard.writeText = () => Promise.reject(new Error("no"));
    });
    await inSheet(page, "Copy link").click();
    await expect(sheet(page).getByRole("status")).toContainText(
      shareUrl("resume"),
    );
    const words = sheet(page).locator("[data-share-copy-result]");
    await expect(words).toHaveText("Couldn’t copy");
    await expect(words).toBeVisible();
  });

  test("Back closes it and stays on the page", async ({ page }) => {
    const opener = page.locator("[data-first-screen] [data-share]");
    const before = page.url();
    await open(page, opener, "dev");
    await page.goBack();
    await expectClosed(page, opener);
    expect(page.url()).toBe(before);

    // Closed another way, it leaves nothing for Back to step through.
    await open(page, opener, "dev");
    await inSheet(page, "Close").click();
    await expectClosed(page, opener);
    await expect
      .poll(() => page.evaluate(() => history.state?.sheet))
      .toBeUndefined();
  });

  test("it closes by its button, Escape, and a press outside, and focus goes back", async ({
    page,
  }) => {
    const opener = page.locator("[data-first-screen] [data-share]");
    const ways = [
      () => inSheet(page, "Close").click(),
      () => page.keyboard.press("Escape"),
      () => page.mouse.click(6, 6),
    ];
    for (const leave of ways) {
      await open(page, opener, "dev");
      await expect(sheet(page).locator("[data-share-panel]")).toBeFocused();
      await leave();
      await expectClosed(page, opener);
    }
  });

  for (const theme of ["light", "dark"]) {
    test(`it passes axe in ${theme}, front and back`, async ({ page }) => {
      if (theme === "dark") {
        await page.evaluate(() => localStorage.setItem("theme", "dark"));
        await page.reload();
      }
      for (const id of ["lead", "ai"] as const) {
        const opener = page.locator(`[data-share=${id}]`);
        await (await openerOf(folds(page).filter({ has: opener }))).click();
        await open(page, opener, id);
        await auditSheet(page, `${id}, front`);
        await sheet(page).locator("[data-share-turn]").click();
        await expect(side(page, "back")).toBeVisible();
        await auditSheet(page, `${id}, back`);
        await page.keyboard.press("Escape");
        await expectClosed(page, opener);
      }
    });
  }
});

/** The turn and the way in have ended, so nothing is edge on or half see-through. */
const settled = (page: Page) =>
  page.waitForFunction(() =>
    document
      .querySelector("dialog[open]")!
      .getAnimations({ subtree: true })
      .every((move) => move.playState !== "running"),
  );

async function auditSheet(page: Page, name: string) {
  await settled(page);
  await audit(page, name, "dialog[open]");
}

test.describe("a card's short address", () => {
  test("sends you to the right place, and Back skips it", async ({ page }) => {
    for (const id of shareIds) {
      await arriveAt(page, `/the/${id}`);
      await expect(page).toHaveURL(shareCard(id).to);
      await page.goBack();
      await expect(page).toHaveURL("about:blank");
    }
  });

  test.describe("to a link reader, which runs no script", () => {
    test.use({ javaScriptEnabled: false });

    test("has the card's title, words, and picture", async ({
      page,
      request,
    }) => {
      const meta = (name: string) =>
        page
          .locator(`meta[property="${name}"], meta[name="${name}"]`)
          .getAttribute("content");
      for (const id of shareIds) {
        const card = shareCard(id);
        const picture = `https://www.johnthedev.com${sharePicture(id)}`;
        await page.goto(`/the/${id}`);
        await expect(page).toHaveTitle(`${shareTitle(card)} | John McGuinness`);
        expect(await meta("og:title")).toBe(await page.title());
        expect(await meta("og:url")).toBe(shareUrl(id));
        const says = (card.link ?? card.claim).replaceAll("'", "\u2019");
        expect(await meta("og:description")).toContain(says);
        expect(await meta("description")).toContain(says);
        expect(await meta("og:image")).toBe(picture);
        expect(await meta("twitter:image")).toBe(picture);
        expect(await meta("twitter:card")).toBe("summary_large_image");
        expect(await meta("og:image:alt")).toContain(card.alt);
        expect(await meta("robots")).toBe("noindex");
        await expect(page.locator("meta[http-equiv]")).toHaveCount(0);
        await expect(page.getByRole("link")).toHaveAttribute("href", card.to);

        const file = await request.get(sharePicture(id));
        expect(file.headers()["content-type"]).toBe("image/png");
        // A PNG's width and height are at bytes 16 and 20.
        const bytes = await file.body();
        expect([bytes.readUInt32BE(16), bytes.readUInt32BE(20)]).toEqual([
          2400, 1260,
        ]);
      }
    });
  });
});

test.describe("without script", () => {
  test.use({ javaScriptEnabled: false });

  test("there is no Share button", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("[data-share]").first()).toBeAttached();
    await expect(page.locator("[data-share]:visible")).toHaveCount(0);
  });
});
