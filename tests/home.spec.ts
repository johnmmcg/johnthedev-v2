import type { Locator, Page } from "@playwright/test";
import { run } from "../src/data/ai";
import { titleIds, titleNames, type TitleId } from "../src/data/site";
import { arriveAt, expect, folds, openerOf, test } from "./site";

const radio = (page: Page, title: TitleId) =>
  page.getByRole("radio", { name: titleNames[title] });

/** The picker, the drawing, and the address all agree on the title. */
async function expectTitle(page: Page, title: TitleId) {
  await expect(radio(page, title)).toBeChecked();
  await expect(page.locator(`[data-scene=${title}]`)).toBeVisible();
  await expect(page.locator("[data-scene]:visible")).toHaveCount(1);
  await expect(page).toHaveURL(title === "dev" ? "/" : `/?t=${title}`);
}

test.describe("the title picker", () => {
  test("a click changes the drawing and the address", async ({ page }) => {
    await page.goto("/");
    await expectTitle(page, "dev");
    for (const title of [...titleIds].reverse()) {
      await radio(page, title).click();
      await expectTitle(page, title);
    }
  });

  test("the arrow keys go from title to title", async ({ page }) => {
    await page.goto("/");
    await radio(page, titleIds[0]).focus();
    for (const title of titleIds.slice(1)) {
      await page.keyboard.press("ArrowRight");
      await expect(radio(page, title)).toBeFocused();
      await expectTitle(page, title);
    }
    await page.keyboard.press("ArrowLeft");
    await expectTitle(page, titleIds.at(-2)!);
  });

  test("a link to a title opens on it", async ({ page }) => {
    await page.goto("/?t=lead");
    await expectTitle(page, "lead");
    await page.goto("/?t=nonsense");
    await expect(radio(page, "dev")).toBeChecked();
  });
});

test.describe("the title's flight to the header", () => {
  const landed = "html[data-lifted]:not([data-flying])";
  const home = "html:not([data-lifted]):not([data-flying])";
  const sizes = [
    { width: 320, height: 568 },
    { width: 402, height: 780 },
    { width: 820, height: 1180 },
    { width: 1440, height: 900 },
  ];

  /** Scrolls to `y`, holds the flight still as it starts, and steps through it: the closest
      any two words come. The boxes are cut to the letters, and count as apart when they are
      clear of each other either sideways or up and down. All of it runs in the page, so a
      slow machine can't miss the flight. */
  const closest = (page: Page, y: number) =>
    page.evaluate(async (y) => {
      scrollTo(0, y);
      while (!document.documentElement.hasAttribute("data-flying"))
        await new Promise(requestAnimationFrame);
      const flights = document
        .getAnimations()
        .filter(
          ({ effect }) =>
            effect instanceof KeyframeEffect &&
            effect.target?.matches("body > div[aria-hidden] > span") &&
            "transform" in effect.getKeyframes()[0],
        );
      const words = flights.map(({ effect }) => {
        const { target } = effect as KeyframeEffect;
        return { target: target!, text: target!.textContent };
      });
      for (const flight of flights) flight.pause();
      let gap = Infinity;
      for (let time = 0; time <= 460; time += 10) {
        for (const flight of flights) flight.currentTime = time;
        const boxes = words.map(({ target, text }) => {
          const { left, right, top, bottom, height } =
            target.getBoundingClientRect();
          return {
            text,
            left,
            right,
            top: top + height * 0.14,
            bottom: bottom - height * (text === "John the" ? 0.12 : 0.04),
          };
        });
        boxes.forEach((a, i) => {
          for (const b of boxes.slice(i + 1)) {
            if (a.text === b.text) continue;
            const over = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
            gap = Math.min(gap, Math.max(b.left - a.right, -over));
          }
        });
      }
      for (const flight of flights) flight.play();
      return { words: new Set(words.map(({ text }) => text)).size, gap };
    }, y);

  for (const title of ["lead", "product"] as const)
    test(`no two words of ${title} touch, there or back`, async ({ page }) => {
      for (const size of sizes) {
        await page.setViewportSize(size);
        await page.goto(`/?t=${title}`);
        await page.evaluate(() => document.fonts.ready);
        for (const [y, end] of [
          [60, landed],
          [0, home],
          // All at once, as the End key or a link far down the page goes.
          [3000, landed],
          [0, home],
        ] as const) {
          const { words, gap } = await closest(page, y);
          expect(words).toBe(title === "lead" ? 2 : 3);
          expect(gap, `${size.width} wide, to ${y}`).toBeGreaterThan(0);
          await expect(page.locator(end)).toBeAttached();
        }
      }
    });

  test("a phone's toolbar coming or going doesn't cut it short", async ({
    page,
  }) => {
    await page.goto("/?t=lead");
    const wasFlying = await page.evaluate(async () => {
      const frame = () => new Promise(requestAnimationFrame);
      scrollTo(0, 60);
      while (!document.documentElement.hasAttribute("data-flying"))
        await frame();
      dispatchEvent(new Event("resize"));
      return document.documentElement.hasAttribute("data-flying");
    });
    expect(wasFlying).toBe(true);
    await expect(page.locator(landed)).toBeAttached();
  });

  test("turning back midway ends at the top, with nothing left over", async ({
    page,
  }) => {
    await page.goto("/?t=lead");
    await page.evaluate(async () => {
      scrollTo(0, 60);
      while (!document.documentElement.hasAttribute("data-flying"))
        await new Promise(requestAnimationFrame);
      scrollTo(0, 0);
    });
    await expect(page.locator(home)).toBeAttached();
    await expect(page.locator("body > div[aria-hidden] > span")).toHaveCount(0);
  });
});

test("a coffee tapped on the shelf trades places with the one on the table", async ({
  page,
}) => {
  await page.goto("/?t=coffee");
  const table = page.getByRole("group", { name: "The coffee on the table" });
  const coffee = (name: string) => table.getByRole("button", { name });
  const left = async (name: string) =>
    Math.round((await coffee(name).boundingBox())!.x);
  await expect(coffee("Sey")).toHaveAttribute("aria-pressed", "true");
  const [shelfSpot, tableSpot] = [await left("Queen City"), await left("Sey")];

  await coffee("Queen City").click();
  await expect(coffee("Queen City")).toHaveAttribute("aria-pressed", "true");
  await expect(coffee("Sey")).toHaveAttribute("aria-pressed", "false");
  await expect.poll(() => left("Queen City")).toBe(tableSpot);
  await expect.poll(() => left("Sey")).toBe(shelfSpot);

  await coffee("Sey").focus();
  await page.keyboard.press("Enter");
  await expect(coffee("Sey")).toHaveAttribute("aria-pressed", "true");
  await expect.poll(() => left("Sey")).toBe(tableSpot);
});

test("swapping the coffee starts the pour again", async ({ page }) => {
  await page.goto("/?t=coffee");
  const scene = page.locator("[data-stage] [data-scene=coffee]").first();
  await expect(scene).toHaveAttribute("data-pouring", "");
  await expect(scene).not.toHaveAttribute("data-pouring", "");
  await page.getByRole("button", { name: "Queen City" }).click();
  await expect(scene).toHaveAttribute("data-fresh", "");
  await expect(scene).toHaveAttribute("data-pouring", "");
  await expect(scene).not.toHaveAttribute("data-fresh", "");
});

test("the commit graph lights up under the mouse and goes dark after", async ({
  page,
}) => {
  await page.goto("/");
  const graph = page.locator("[data-graph]");
  const lit = page.locator("[data-graph] i[style*='--near']");
  const box = (await graph.boundingBox())!;
  await page.mouse.move(box.x + box.width * 0.15, box.y + box.height * 0.3);
  await expect(lit.first()).toBeAttached();
  await page.mouse.move(box.x - 40, box.y + box.height * 0.3);
  await expect(lit).toHaveCount(0);
});

test("squares in the commit graph glow at random, and stop off screen", async ({
  page,
}) => {
  await page.goto("/");
  const glowing = () =>
    page.evaluate(
      () =>
        document
          .querySelector("[data-graph]")!
          .getAnimations({ subtree: true })
          .filter(({ playState }) => playState === "running").length,
    );
  await expect.poll(glowing).toBeGreaterThan(2);
  await page.evaluate(() => window.scrollTo(0, 4000));
  await expect.poll(glowing, { timeout: 10_000 }).toBe(0);
});

test("the bike coasts to a stop when you reach it, and its duck squeezes", async ({
  page,
}) => {
  await page.goto("/");
  const bike = page.locator("[data-bike]");
  await expect(bike).toHaveAttribute("data-waiting", "");
  await bike.scrollIntoViewIfNeeded();
  await expect(bike).not.toHaveAttribute("data-waiting", "");
  await expect(bike).toHaveCSS("translate", "none");
  const duck = page.getByRole("button", {
    name: "Squeeze the duck in the basket",
  });
  await duck.click();
  await expect(duck).toHaveAttribute("data-squeezed", "");
});

test("the duck shakes when hovered and squeezes when pressed", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", ({ message }) => errors.push(message));
  await page.goto("/?t=lead");
  const duck = page.getByRole("button", { name: "Squeeze the rubber duck" });
  await expect(duck).toBeEnabled();
  await duck.evaluate((el) => {
    const seen: string[] = [];
    Object.assign(window, { seen });
    new MutationObserver(() => {
      if (el.dataset.play) seen.push(el.dataset.play);
    }).observe(el, { attributeFilter: ["data-play"] });
  });
  await duck.click();
  await expect
    .poll(() =>
      page.evaluate(() => (window as unknown as { seen: string[] }).seen),
    )
    .toEqual(["shake", "squeeze"]);
  await expect(duck).not.toHaveAttribute("data-play");
  expect(errors).toEqual([]);
});

test("one press of the duck is one squeak", async ({ page }) => {
  await page.addInitScript(() => {
    const squeaks: number[] = [];
    Object.assign(window, { squeaks });
    const { start } = AudioBufferSourceNode.prototype;
    AudioBufferSourceNode.prototype.start = function () {
      squeaks.push(this.playbackRate.value);
      start.call(this);
    };
  });
  await page.goto("/?t=lead");
  const count = () =>
    page.evaluate(
      () => (window as unknown as { squeaks: number[] }).squeaks.length,
    );
  const duck = page.getByRole("button", { name: "Squeeze the rubber duck" });
  await duck.click();
  await expect.poll(count).toBe(1);
  // The space bar scrolls the page again.
  await expect(duck).not.toBeFocused();
  // Holding Enter down is one press too.
  await duck.focus();
  for (let i = 0; i < 4; i++) await page.keyboard.down("Enter");
  await page.keyboard.up("Enter");
  await expect.poll(count).toBe(2);
  await page.waitForTimeout(700);
  expect(await count()).toBe(2);
});

test("the line of music plays, pauses, and ends on its own", async ({
  page,
}) => {
  await page.goto("/");
  const scene = page.locator("[data-conducting]");
  const play = scene.getByRole("button", { name: "Play the music" });
  const pause = scene.getByRole("button", { name: "Pause the music" });
  // A note's bounce is too short to catch from out here, so the page keeps count.
  await scene.evaluate((el) => {
    const bounced: string[] = [];
    new MutationObserver((all) => {
      for (const { target } of all) {
        const note = target as SVGElement;
        if (note.hasAttribute("data-lit")) bounced.push(note.dataset.beat!);
      }
    }).observe(el, { subtree: true, attributeFilter: ["data-lit"] });
    Object.assign(window, { bounced });
  });
  const bounced = () =>
    page.evaluate(() => (window as unknown as { bounced: string[] }).bounced);
  await scene.scrollIntoViewIfNeeded();

  await play.click();
  await expect.poll(async () => (await bounced()).length).toBeGreaterThan(1);
  await pause.click();
  await expect(play).toBeVisible();
  const before = (await bounced()).length;
  await page.waitForTimeout(700);
  expect(await bounced()).toHaveLength(before);

  // It goes on from there, and every note bounces once, in order.
  await play.click();
  await expect(pause).toBeVisible();
  await expect(play).toBeVisible({ timeout: 12_000 });
  const all = await scene
    .locator("[data-note]")
    .evaluateAll((notes) =>
      notes
        .map((note) => (note as SVGElement).dataset.beat!)
        .sort((a, b) => Number(a) - Number(b)),
    );
  expect(await bounced()).toEqual(all);
  await expect(scene.locator("[data-lit]")).toHaveCount(0);
});

test("the fold demo's one button leads to the end", async ({ page }) => {
  await page.goto("/#hood");
  const demo = page.locator("flow-demo");
  const say = demo.getByRole("status");
  for (const [name, then] of [
    ["Change the Rules step", "Rules live in 2 places"],
    ["Fold it into one flow", "One flow for both"],
    ["Change the Rules step", "Just one edit"],
    ["Save the change", "Done!"],
  ]) {
    await demo.getByRole("button", { name }).click();
    await expect(say).toContainText(then);
  }
});

/* Or parts of the title on its way out show through the one coming in. */
test("each title keeps its layers to itself", async ({ page }) => {
  await page.goto("/");
  const layers = await page
    .locator("[data-scene]")
    .evaluateAll((all) =>
      all.map((scene) => getComputedStyle(scene).isolation),
    );
  expect(layers).toEqual(Array(6).fill("isolate"));
});

test.describe("the folds", () => {
  test("a click opens each one, and Close closes it", async ({ page }) => {
    await page.goto("/");
    const all = await folds(page).all();
    expect(all.length).toBeGreaterThan(0);
    for (const fold of all) {
      const opener = await openerOf(fold);
      await expect(fold).toBeHidden();
      await opener.click();
      await expect(opener).toHaveAttribute("aria-expanded", "true");
      await expect(fold).toBeVisible();
      await fold.getByRole("button", { name: "Close", exact: true }).click();
      await expect(opener).toHaveAttribute("aria-expanded", "false");
      await expect(fold).toBeHidden();
      await expect(opener).toBeFocused();
    }
  });

  test("a link from outside to something inside opens it", async ({ page }) => {
    await page.goto("/");
    const inside = await folds(page).evaluateAll((all) =>
      all.map((fold) => (fold.querySelector("[id]:not(svg *)") ?? fold).id),
    );
    expect(inside.length).toBeGreaterThan(0);
    for (const id of inside) {
      await arriveAt(page, `/#${id}`);
      await expect(page.locator(`#${id}`), `/#${id}`).toBeInViewport();
    }
  });

  test("a link on the page that promises more opens it", async ({ page }) => {
    await page.goto("/");
    const link = page.locator("a[data-opens][href^='#']:visible").first();
    const target = page.locator((await link.getAttribute("href"))!);
    await link.click();
    await expect(target).toBeInViewport();
    await expect(
      page.locator("main button[aria-controls][aria-expanded=true]").first(),
    ).toBeInViewport();
    await expect(folds(page).filter({ visible: true })).toHaveCount(1);
  });
});

test("the arrow keys, Home, and End move through each set of tabs", async ({
  page,
}) => {
  await page.goto("/");
  const lists = page.getByRole("tablist", { includeHidden: true });
  const firsts = await lists.evaluateAll((all) =>
    all.map((list) =>
      list.querySelector("[role=tab]")!.getAttribute("aria-controls"),
    ),
  );
  expect(firsts.length).toBeGreaterThan(0);
  for (const [i, first] of firsts.entries()) {
    await arriveAt(page, `/#${first}`);
    const tabs = lists.nth(i).getByRole("tab");
    const last = (await tabs.count()) - 1;
    await tabs.first().focus();
    for (const [key, at] of [
      ["ArrowRight", 1],
      ["End", last],
      ["ArrowRight", 0],
      ["ArrowLeft", last],
      ["Home", 0],
    ] as const) {
      await page.keyboard.press(key);
      await expectTab(tabs, at);
    }
  }
});

test("under the hood, the tabs stay in view, and a pick starts at its top", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 664 });
  await arriveAt(page, "/#model-unfurl");
  const bar = page.locator("[data-bar]");
  await expect(bar.getByRole("button")).toContainText("Under the hood");
  await page.evaluate(() => window.scrollBy({ top: 500, behavior: "instant" }));
  const strip = page.locator("[data-strip]");
  const under = async (el: Locator) => {
    const box = (await el.boundingBox())!;
    return Math.round(box.y + box.height);
  };
  const barFoot = await under(bar);
  expect(Math.round((await strip.boundingBox())!.y)).toBe(barFoot);
  await strip.getByRole("tab", { name: "On call" }).click();
  const part = (await page.locator("#model-on-call").boundingBox())!;
  const gap = part.y - (await under(strip));
  expect(gap).toBeGreaterThan(0);
  expect(gap).toBeLessThan(40);
});

test("on a laptop, all nine faces stand in their own columns", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await arriveAt(page, "/#resume");
  const stops = page.locator("#resume li.stop");
  await expect(stops).toHaveCount(9);
  for (const stop of await stops.all()) {
    const [column, him] = await Promise.all([
      stop.boundingBox(),
      stop.locator("picture").boundingBox(),
    ]);
    const middle = (box: typeof column) => box!.x + box!.width / 2;
    expect(Math.abs(middle(him) - middle(column))).toBeLessThan(2);
  }
});

test("going back up with the keyboard, nothing in focus is under the bars", async ({
  page,
  browserName,
}) => {
  test.skip(browserName === "webkit", "Safari's Tab key skips links");
  for (const [width, height, from] of [
    [1440, 900, "ai-more"],
    [390, 664, "ai-more"],
    [390, 664, "model-unfurl"],
  ] as const) {
    await page.setViewportSize({ width, height });
    await arriveAt(page, `/#${from}`);
    await page
      .locator(`#${from}`)
      .locator("a:visible, button:visible")
      .last()
      .focus();
    for (let i = 0; i < 25; i++) {
      await page.keyboard.press("Shift+Tab");
      const hidden = await page.evaluate(() => {
        const el = document.activeElement!;
        if (!el.closest("main") || el.closest("[data-strip]")) return "";
        // The bar goes away at the top of the page.
        if (el.closest("[data-first-screen]")) return "";
        const { top, bottom, height } = el.getBoundingClientRect();
        const strip = el.closest("dev-models")?.querySelector("[data-strip]");
        const bar = document.querySelector("[data-bar]")!;
        const foot = (strip ?? bar).getBoundingClientRect().bottom;
        // A panel can be taller than the screen.
        if (height > window.innerHeight - foot - 16) return "";
        return top < foot && bottom > 0 ? el.textContent!.trim() : "";
      });
      expect(hidden, `at ${width}, from ${from}`).toBe("");
    }
  }
});

/** One tab is chosen and has the keyboard, and its panel is the only one showing. */
async function expectTab(tabs: Locator, at: number) {
  await expect(tabs.nth(at)).toBeFocused();
  for (const [i, tab] of (await tabs.all()).entries()) {
    const panel = tab
      .page()
      .locator(`#${await tab.getAttribute("aria-controls")}`);
    await expect(tab).toHaveAttribute("aria-selected", String(i === at));
    await expect(panel).toBeVisible({ visible: i === at });
  }
}

test("the real run goes one step at a time, both ways, and holds its size", async ({
  page,
}) => {
  const demo = page.locator("conductor-demo");
  const next = demo.locator("[data-main]");
  const back = demo.getByRole("button", { name: "Back" });
  const steps = Object.values(run.steps);
  const expectStep = async (at: number) => {
    await expect(demo.locator("[data-step]:visible")).toHaveCount(1);
    await expect(
      demo.getByRole("heading", { name: steps[at].name }),
    ).toBeVisible();
    await expect(next).toHaveAccessibleName(steps[at].next);
  };

  for (const [width, height] of [
    [1440, 900],
    [390, 844],
    [320, 568],
  ]) {
    await page.setViewportSize({ width, height });
    await arriveAt(page, "/#ai-more");
    await expectStep(0);
    await expect(back).toHaveAttribute("aria-disabled", "true");
    const size = (await demo.boundingBox())!.height;
    expect(size, `at ${width}, under the header`).toBeLessThan(height - 56);

    await next.focus();
    for (let at = 1; at < steps.length; at++) {
      await page.keyboard.press("Enter");
      await expectStep(at);
      await expect(next).toBeFocused();
      await expect(demo.getByRole("status")).toContainText(
        `${steps[at].name}. Step ${at + 1} of ${steps.length}`,
      );
      expect((await demo.boundingBox())!.height).toBeCloseTo(size, 0);
    }
    await back.click();
    await expectStep(steps.length - 2);
    if (width < 1152) {
      // The first is open. Opening one closes the last, and all of them can be closed.
      const duck = demo.locator("[data-duck-note]");
      const [first, ...others] = run.turnedDown;
      await expect(demo.getByText(first.points[0])).toBeVisible();
      for (const { what, points } of [...others, first]) {
        await demo.getByText(what).click();
        await expect(demo.locator(".points:visible")).toHaveCount(1);
        await expect(demo.getByText(points[0])).toBeVisible();
        expect((await demo.boundingBox())!.height).toBeCloseTo(size, 0);
      }
      // Its corner of the panel is just above the button.
      await next.scrollIntoViewIfNeeded();
      await expect(duck).not.toBeInViewport();
      await demo.getByText(first.what).click();
      await expect(demo.locator(".points:visible")).toHaveCount(0);
      await next.scrollIntoViewIfNeeded();
      await expect(duck).toBeInViewport({ ratio: 0.9 });
      expect((await demo.boundingBox())!.height).toBeCloseTo(size, 0);
    }
    await next.click();
    await next.click();
    await expectStep(0);
  }
});

test("a link to elsewhere on the page offers the way back to it", async ({
  page,
}) => {
  await arriveAt(page, "/#ai-more");
  const back = page.getByRole("button", { name: "Back to John the AI dev" });
  await expect(back).toBeHidden();
  const demo = page.locator("conductor-demo");
  for (let i = 0; i < 5; i++) await demo.locator("[data-main]").click();
  const link = demo.getByRole("link", { name: "the notes" });
  await link.scrollIntoViewIfNeeded();
  const top = () => link.evaluate((el) => el.getBoundingClientRect().top);
  const was = await top();

  await link.click();
  await expect(page).toHaveURL(/#ai$/);
  await back.click();
  await expect(link).toBeFocused();
  await expect.poll(async () => Math.abs((await top()) - was)).toBeLessThan(3);
  await expect(back).toBeHidden();

  // Reading on folds it to one button that opens it again, and it's whole for the next link.
  await link.click();
  await expect(page.locator("[data-way-back]")).toHaveAttribute(
    "data-to",
    "down",
  );
  const width = async () =>
    (await page.locator("[data-way-back]").boundingBox())!.width;
  await expect.poll(width).toBeGreaterThan(90);
  await page.waitForTimeout(1500);
  await expect(back).toBeVisible();
  await page.mouse.move(400, 400);
  await page.mouse.wheel(0, -160);
  const small = page.getByRole("button", { name: "Show the way back" });
  await expect(small).toBeVisible();
  await expect.poll(width).toBeLessThan(50);
  await small.click();
  await expect.poll(width).toBeGreaterThan(90);
  await expect(back).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(back).toBeHidden();
  await link.click();
  await expect.poll(width).toBeGreaterThan(90);

  // Getting back to the link on your own puts it away, once the page has stopped moving.
  await expect(link).not.toBeInViewport();
  let last = NaN;
  await expect
    .poll(async () => {
      const before = last;
      last = await top();
      return last - before;
    })
    .toBe(0);
  await link.scrollIntoViewIfNeeded();
  await expect(back).toBeHidden();

  // The header's own links are only a way to get around.
  await page.evaluate(() => {
    document.querySelector<HTMLElement>("[data-to='dev']")!.click();
  });
  await expect(page).toHaveURL(/#dev$/);
  await expect(back).toBeHidden();
});

test("a link to another page offers the way back to it", async ({ page }) => {
  await arriveAt(page, "/#ai-more");
  const back = page.getByRole("button", { name: "Back to John the AI dev" });
  const demo = page.locator("conductor-demo");
  for (let i = 0; i < 5; i++) await demo.locator("[data-main]").click();
  await demo.getByText("A longer timeout for slow scores").click();
  const link = demo.getByRole("link", { name: "about 60%" });
  await link.scrollIntoViewIfNeeded();
  await page.waitForTimeout(700);
  const top = () => link.evaluate((el) => el.getBoundingClientRect().top);
  const was = await top();
  await link.click();
  await expect(page).toHaveURL(/cold-start$/);
  await back.click();
  await expect(page).toHaveURL(/#ai-more$/);
  await expect(link).toBeVisible();
  await expect.poll(async () => Math.abs((await top()) - was)).toBeLessThan(12);

  // Its header already leads back to this one.
  await arriveAt(page, "/#hood");
  await page.locator('#hood a[href="/unfurl/cold-start"]').first().click();
  await expect(page).toHaveURL(/cold-start$/);
  await expect(back).toBeHidden();
});

test("dark mode sticks across a reload and on other pages", async ({
  page,
}) => {
  const paper = () =>
    page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  const dark = page.getByRole("button", { name: "Dark mode" });
  const menu = page.locator("summary", { hasText: "Menu" });

  await page.goto("/license");
  const light = await paper();
  await menu.click();
  await dark.click();
  await expect(dark).toHaveAttribute("aria-pressed", "true");
  const night = await paper();
  expect(night).not.toBe(light);

  await page.reload();
  expect(await paper()).toBe(night);
  await page.goto("/");
  expect(await paper()).toBe(night);

  await page.goto("/license");
  await menu.click();
  await dark.click();
  await page.reload();
  expect(await paper()).toBe(light);
});

test.describe("with reduced motion", () => {
  test.use({ contextOptions: { reducedMotion: "reduce" } });

  test("nothing moves, and everything still works", async ({ page }) => {
    await page.goto("/");
    const moving = () =>
      page.evaluate(
        () =>
          document.getAnimations().filter((a) => a.playState === "running")
            .length,
      );
    expect(await moving()).toBe(0);

    await radio(page, "puzzle").click();
    await expectTitle(page, "puzzle");
    expect(await moving()).toBe(0);

    await radio(page, "coffee").click();
    const bag = page.getByRole("button", { name: "Queen City" });
    await bag.click();
    await expect(bag).toHaveAttribute("aria-pressed", "true");
    expect(await moving()).toBe(0);

    // A far jump is there at once: nothing scrolls on the frames after it.
    await page.evaluate(() => {
      document.querySelector<HTMLElement>("a[href='#also']")!.click();
    });
    const after = await page.evaluate(async () => {
      const spots = [window.scrollY];
      for (let i = 0; i < 10; i++) {
        await new Promise((done) => requestAnimationFrame(done));
        spots.push(window.scrollY);
      }
      return spots;
    });
    expect(after[0]).toBeGreaterThan(1000);
    expect(new Set(after).size).toBe(1);

    for (const fold of await folds(page).all()) {
      await (await openerOf(fold)).click();
      await expect(fold).toBeVisible();
      expect(await moving()).toBe(0);
    }
    for (const _ of Object.keys(run.steps)) {
      await page.locator("conductor-demo [data-main]").click();
      expect(await moving()).toBe(0);
    }
  });
});

test.describe("without script", () => {
  test.use({
    javaScriptEnabled: false,
    contextOptions: { reducedMotion: "reduce" },
  });

  test("everything folded or behind a tab is there to read", async ({
    page,
  }) => {
    await page.goto("/");
    const parts = page.locator(
      "main :is([role=region][id], [role=tabpanel], blockquote, conductor-demo [data-step])",
    );
    expect(await parts.count()).toBeGreaterThan(0);
    expect(await unreadable(parts)).toEqual([]);

    await page.goto("/resume");
    const jobs = page.locator("main :is(li, h2, h3)");
    expect(await jobs.count()).toBeGreaterThan(0);
    expect(await unreadable(jobs)).toEqual([]);
  });
});

/** The parts with words in them that take no room on the page, or can't be seen. */
const unreadable = (parts: Locator) =>
  parts.evaluateAll((all) =>
    all
      .filter((el) => {
        const { height } = el.getBoundingClientRect();
        const seen = el.checkVisibility({
          opacityProperty: true,
          visibilityProperty: true,
        });
        return el.textContent!.trim() && (!seen || height < 12);
      })
      .map((el) => el.id || el.textContent!.trim().slice(0, 60)),
  );

test("the header lights no section until the page is in one", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 860 });
  await page.goto("/");
  await page.evaluate(() => window.scrollTo(0, 60));
  const lit = page.locator("[data-section-nav] [aria-current]");
  await expect(page.locator("[data-bar]")).not.toHaveAttribute("inert");
  await expect(lit).toHaveCount(0);
  await page.locator("[data-section-nav] a[data-to=principles]").click();
  await expect(lit).toHaveText("the principles");
  await page.getByRole("link", { name: "Back to top", exact: true }).click();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
});

test.describe("the design review on a phone", () => {
  test.use({ viewport: { width: 393, height: 740 } });
  test("a circle goes to its step, and the arrows go on from there", async ({
    page,
  }) => {
    await arriveAt(page, "/#design-review");
    const board = page.locator("#design-review");
    const step = (name: string) => board.getByRole("button", { name });
    await step("Step 3, I send in agents").click();
    await expect(step("Step 3")).toHaveAttribute("aria-current", "true");
    await expect(board.getByRole("status")).toHaveText(/Step 3 of 4/);
    await step("Next step").click();
    await expect(step("Step 4")).toHaveAttribute("aria-current", "true");
    await expect(step("Next step")).toHaveAttribute("aria-disabled", "true");
    await step("Step 1").click();
    await expect(step("Step 1")).toHaveAttribute("aria-current", "true");
    await step("Next step").dblclick();
    await expect(step("Step 3")).toHaveAttribute("aria-current", "true");
  });
});
