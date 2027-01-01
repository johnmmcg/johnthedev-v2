import type { Locator, Page } from "@playwright/test";
import { run } from "../src/data/ai";
import { favorites } from "../src/data/favorites";
import { principles } from "../src/data/principles";
import { titleIds, titleNames, type TitleId } from "../src/data/site";
import { arriveAt, expect, folds, openerOf, seeAll, test } from "./site";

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

  test("a pick made before the page is ready still counts", async ({
    page,
  }) => {
    let ready = () => {};
    const held = new Promise<void>((done) => (ready = done));
    await page.route(/\.js(\?|$)/, async (route) => {
      await held;
      await route.continue();
    });
    await page.goto("/", { waitUntil: "commit" });
    await page.locator("#pick-coffee").check({ force: true });
    ready();
    await expect(page.locator("html")).toHaveAttribute("data-title", "coffee");
    await expect(page).toHaveURL(/t=coffee/);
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

test.describe("a jump, frame by frame", () => {
  test.use({ viewport: { width: 393, height: 740 } });

  type Part = { left: number; top: number; height: number; shown: number };
  type Frame = {
    time: number;
    /** What the header says. Two at once while one follows the other. */
    names: string[];
    /** The title's words, and everywhere each of them is drawn. */
    words: Part[][];
  };

  /** Follows a link the way a click does, and looks at every frame until the page, the
      title and the header are all still again. `stop` takes over on the way. */
  const follow = (page: Page, href: string, stop?: "touchstart") =>
    page.evaluate(
      async ({ href, stop }) => {
        const root = document.documentElement;
        const bar = document.querySelector("[data-bar]")!;
        const john = document.querySelector("[data-title-john]")!;
        const marks = document.querySelectorAll(
          `[data-scene="${root.dataset.title}"] .title-mark`,
        );
        const words = [john, ...marks].map((el) => el.textContent!.trim());

        const shownOf = (el: Element | null) => {
          let shown = 1;
          for (; el && shown; el = el.parentElement) {
            const { display, opacity } = getComputedStyle(el);
            shown *= display === "none" ? 0 : Number(opacity);
          }
          return shown;
        };
        const partOf = (root: Element, word: string) => {
          const texts = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
          while (texts.nextNode()) {
            const text = texts.currentNode as Text;
            const at = text.data.lastIndexOf(word);
            if (at < 0) continue;
            const range = document.createRange();
            range.setStart(text, at);
            range.setEnd(text, at + word.length);
            const { left, top, height } = range.getBoundingClientRect();
            const shown = shownOf(text.parentElement);
            return shown > 0.01 ? [{ left, top, height, shown }] : [];
          }
          return [];
        };

        const look = (time: number) => {
          const names = [...bar.querySelectorAll("[data-header-title] > *")]
            .filter((name) => name.getClientRects().length)
            .filter((name) => shownOf(name) > 0.01);
          const drawn = [
            john,
            ...marks,
            ...names,
            ...document.querySelectorAll("body > div[aria-hidden] > span"),
          ];
          return {
            time,
            names: names.map((name) =>
              name.textContent!.replace(/\s+/g, " ").trim(),
            ),
            words: words.map((word) => drawn.flatMap((el) => partOf(el, word))),
          };
        };

        // How it is at rest. The first frame after the press can be on its way already.
        const frames = [look(await new Promise(requestAnimationFrame))];
        const link = [
          ...document.querySelectorAll<HTMLElement>(`a[href="${href}"]`),
        ].find((el) => el.getClientRects().length)!;
        link.click();
        let still = 0;
        let was = NaN;
        while (still < 45) {
          const time = await new Promise(requestAnimationFrame);
          frames.push(look(time));
          if (stop && scrollY > innerHeight * 0.8) {
            dispatchEvent(new Event(stop));
            stop = undefined;
          }
          const busy =
            scrollY !== was ||
            root.hasAttribute("data-flying") ||
            bar.querySelector("[data-leaving]");
          still = busy ? 0 : still + 1;
          was = scrollY;
        }
        return frames;
      },
      { href, stop },
    ) as Promise<Frame[]>;

  const open = async (page: Page, address: string) => {
    await page.goto(address);
    await page.evaluate(() => document.fonts.ready);
  };
  const said = (frames: Frame[]) =>
    [...new Set(frames.flatMap(({ names }) => names))].sort();

  test("the header names where it's going, and nothing on the way", async ({
    page,
  }) => {
    await open(page, "/?t=lead");
    const jumps: [href: string, names: string[]][] = [
      // Past the résumé, both ways.
      ["#lead", ["John the lead"]],
      ["#top", ["John the lead"]],
      ["#lead", ["John the lead"]],
      // Past the dev and AI sections. This one fades.
      ["#references", ["John the lead", "References"]],
      // Past the AI section and what's under the hood.
      ["#dev", ["References", "John the dev"]],
      ["#top", ["John the dev", "John the lead"]],
    ];
    for (const [href, names] of jumps) {
      const frames = await follow(page, href);
      const others = said(frames).filter((name) => !names.includes(name));
      expect(others, href).toEqual([]);
      // The header is gone at the top, and a slow machine can miss its last name there.
      if (href !== "#top")
        expect(frames.at(-1)!.names, href).toEqual([names.at(-1)]);
    }
  });

  test("the header goes back to following the page when you take over", async ({
    page,
  }) => {
    await open(page, "/?t=lead");
    await follow(page, "#lead", "touchstart");
    await expect(page.locator("[data-open-sections]")).toContainText(
      "The résumé",
    );
  });

  test("a flick past several sections doesn't name them all", async ({
    page,
  }) => {
    await open(page, "/?t=lead");
    await follow(page, "#lead");
    const changes = await page.evaluate(async () => {
      const box = [...document.querySelectorAll("[data-header-title]")].find(
        (el) => el.getClientRects().length,
      )!;
      const times: number[] = [];
      const name = () => box.querySelector("[data-name]:not([hidden])");
      let last = name();
      new MutationObserver(() => {
        if (name() === last) return;
        last = name();
        times.push(performance.now());
      }).observe(box, { subtree: true, attributeFilter: ["hidden"] });
      for (let speed = innerHeight / 9; speed > 1; speed *= 0.98) {
        scrollBy({ top: speed, behavior: "instant" });
        await new Promise(requestAnimationFrame);
      }
      return times;
    });
    expect(changes.length).toBeGreaterThan(0);
    const apart = changes.slice(1).map((time, i) => time - changes[i]);
    // One name takes 470ms to follow another.
    expect(Math.min(Infinity, ...apart)).toBeGreaterThan(470);
  });

  /** The most of a word that is drawn, and the part that is. */
  const main = (parts: Part[]) =>
    parts.reduce((a, b) => (b.shown > a.shown ? b : a));

  for (const [title, href] of [
    ["lead", "#lead"],
    ["puzzle", "#how-to-play"],
  ] as const)
    test(`the title of ${title} is in one piece, there and back`, async ({
      page,
    }) => {
      await open(page, `/?t=${title}`);
      const there = await follow(page, href);
      const back = await follow(page, "#top");
      const [first] = there;

      for (const frames of [there, back])
        frames.forEach(({ time, names, words }, i) => {
          for (const parts of words) {
            // The header has another name for this place, and the title gives way to it.
            if (!parts.length) {
              expect(names).toEqual(["Also John"]);
              continue;
            }
            const solid = parts.filter(({ shown }) => shown > 0.6);
            expect(solid.length, "drawn twice").toBeLessThan(2);
            if (title === "lead")
              expect(main(parts).shown, "missing").toBeGreaterThan(0.4);
          }
          const last = frames[i - 1];
          if (!last) return;
          words.forEach((parts, word) => {
            if (!parts.length || !last.words[word].length) return;
            const is = main(parts);
            const was = main(last.words[word]);
            // Nothing on this screen moves as fast as this.
            const most = (time - last.time) * 2 + 6;
            for (const side of ["left", "top", "height"] as const)
              expect(Math.abs(is[side] - was[side]), side).toBeLessThan(most);
          });
          // Two words of a title keep the space between them, give or take a pixel. Linux
          // gives the small ones whole pixels.
          if (words.length < 3 || !words[1].length || !words[2].length) return;
          const space = (of: Part[][]) =>
            (main(of[2]).left - main(of[1]).left) / main(of[1]).height;
          expect(space(words)).toBeLessThan(space(first.words) * 1.12);
        });

      // It comes down to its place, and never goes past it.
      const tops = back
        .filter(({ words }) => words.every(({ length }) => length))
        .map(({ words }) => main(words[0]).top);
      const rest = tops.at(-1)!;
      expect(rest).toBeCloseTo(main(first.words[0]).top, 0);
      expect(Math.max(...tops)).toBeLessThan(rest + 1.5);
    });

  // Safari starts an animation over when a view transition ends, so the title jumped back to
  // the header halfway. No frame measured in a test shows that, only a recording does.
  test("a far jump isn't a view transition", async ({ page }) => {
    await open(page, "/?t=puzzle");
    await page.evaluate(() => {
      document.startViewTransition = () => {
        throw new Error("a view transition");
      };
    });
    const errors: Error[] = [];
    page.on("pageerror", (error) => errors.push(error));
    await follow(page, "#how-to-play");
    await follow(page, "#top");
    expect(errors).toEqual([]);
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

test("the i in the coffee scene opens a link to each roaster", async ({
  page,
}) => {
  await page.goto("/?t=coffee");
  const info = page.locator("summary", { hasText: "Who roasts these" });
  const sey = page.getByRole("link", { name: "Sey Coffee", exact: true });
  await expect(sey).toBeHidden();

  await info.click();
  await expect(
    page.getByText("Featured roasters", { exact: true }),
  ).toBeVisible();
  const roasters = page.locator("details", { has: info }).getByRole("link");
  await expect(roasters).toHaveText([
    "Ilse Coffee",
    "Persimmon Coffee",
    "Queen City Collective Coffee",
    "Tandem Coffee Roasters",
    "Sey Coffee",
  ]);
  for (const roaster of await roasters.all()) {
    await expect(roaster).toBeInViewport({ ratio: 1 });
  }

  await page.keyboard.press("Escape");
  await expect(sey).toBeHidden();
  await expect(info).toBeFocused();

  await info.click();
  await expect(sey).toBeVisible();
  await page.getByText("I brew by hand").click({ position: { x: 4, y: 4 } });
  await expect(sey).toBeHidden();

  // Another title and back: it starts over, shut.
  await info.click();
  await radio(page, "dev").click();
  await radio(page, "coffee").click();
  await expect(info).toBeVisible();
  await expect(sey).toBeHidden();
});

test("each featured favorite says who grew it, how it was made, and who roasted it", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await arriveAt(page, "/#coffee");
  const heading = page.getByRole("heading", {
    name: "Some featured favorites",
  });
  const list = heading.locator("~ ul");
  const cups = list.locator("> li");
  await expect(cups).toHaveCount(3);
  const lines = (index: number) => cups.nth(index).locator("p");
  await expect(list.locator("b")).toHaveText([
    "Leon and Aideen Christianakis",
    "Diego Bermúdez",
    "Pepe Jijón",
  ]);
  await expect(lines(0)).toHaveText([
    /^\s*Washed,\s+Gesha\s*$/,
    "Roasted by Homeground Coffee Roasters",
  ]);
  await expect(lines(1)).toHaveText([
    /^\s*Double\s+Fermentation\s+Thermal\s+Shock,\s+Gesha\s*$/,
    "Roasted by Manhattan Coffee Roasters",
  ]);
  await expect(lines(2)).toHaveText([
    /^\s*Nebula\s+Washed,\s+Mejorado\s*$/,
    "Roasted by Thankfully Coffee",
  ]);
  for (const { roaster } of favorites) {
    await expect(
      list.getByRole("link", { name: roaster.name }),
    ).toHaveAttribute("href", roaster.url!);
  }

  /* What each tastes like, by name and by drawing, and no other drawings come along. */
  for (const [i, { notes }] of favorites.entries()) {
    const tastes = cups.nth(i).getByRole("list", { name: "Tasting notes" });
    await expect(tastes.getByRole("listitem")).toHaveText(notes);
  }
  const drawn = await list
    .locator("use")
    .evaluateAll((all) => all.map((use) => use.getAttribute("href")!.slice(1)));
  const here = await page
    .locator("symbol[id^=note-]")
    .evaluateAll((all) => all.map(({ id }) => id));
  expect(here.toSorted()).toEqual([...new Set(drawn)].toSorted());

  /* On a large phone every line stays one line. A narrower one may fold Diego's in two,
     as some systems draw it a few pixels wider. */
  await page.setViewportSize({ width: 430, height: 844 });
  const tall = await list
    .locator("p")
    .evaluateAll((all) =>
      all.map(
        (line) =>
          line.clientHeight / parseFloat(getComputedStyle(line).lineHeight),
      ),
    );
  for (const count of tall) expect(count).toBeLessThan(1.5);

  /* On any phone all of it fits on the screen. */
  await page.setViewportSize({ width: 390, height: 844 });
  const top = (await heading.boundingBox())!;
  const end = (await page
    .getByRole("link", { name: /^All .* coffees/ })
    .boundingBox())!;
  const bar = (await page.getByRole("banner").boundingBox())!;
  expect(end.y + end.height - top.y).toBeLessThan(844 - bar.height);

  /* The labels are big enough to read and none is cut off, and six sit in even rows. */
  for (const [width, across] of [
    [320, 3],
    [390, 3],
    [768, 3],
    [1280, 6],
  ] as const) {
    await page.setViewportSize({ width, height: 800 });
    const labels = await cups
      .first()
      .getByRole("listitem")
      .evaluateAll((all) =>
        all.map((tile) => ({
          top: Math.round(tile.getBoundingClientRect().top),
          size: parseFloat(getComputedStyle(tile).fontSize),
        })),
      );
    const first = labels.filter(({ top }) => top === labels[0]!.top);
    expect(first, `${width}`).toHaveLength(across);
    for (const { size } of labels) expect(size).toBeGreaterThanOrEqual(13);
    const cut = await cups
      .getByRole("listitem")
      .evaluateAll((all) =>
        all
          .filter((tile) => tile.scrollWidth > tile.clientWidth)
          .map((tile) => tile.textContent!.trim()),
      );
    expect(cut, `${width}`).toEqual([]);
  }

  /* On a laptop the whole open card fits under the bar. */
  const card = (await page.locator("#coffee-more").boundingBox())!;
  const top800 = (await page.getByRole("banner").boundingBox())!.height;
  expect(card.height).toBeLessThan(800 - top800);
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

for (const [width, height] of [
  [1440, 900],
  [1024, 768],
  [390, 844],
  [320, 568],
]) {
  test(`the real run goes one step at a time, both ways, and holds its size, ${width} wide`, async ({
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
    // The first is open. Opening one closes the last, and all of them can be closed.
    const [first, ...others] = run.turnedDown;
    await expect(demo.getByText(first.points[0])).toBeVisible();
    for (const { what, points } of [...others, first]) {
      await demo.getByText(what).click();
      await expect(demo.locator(".points:visible")).toHaveCount(1);
      await expect(demo.getByText(points[0])).toBeVisible();
      expect((await demo.boundingBox())!.height).toBeCloseTo(size, 0);
    }
    if (width < 1024) {
      // Its corner of the panel is just above the button.
      const duck = demo.locator("[data-duck-note]");
      await next.scrollIntoViewIfNeeded();
      await expect(duck).not.toBeInViewport();
      await demo.getByText(first.what).click();
      await expect(demo.locator(".points:visible")).toHaveCount(0);
      await next.scrollIntoViewIfNeeded();
      await expect(duck).toBeInViewport({ ratio: 0.9 });
    } else {
      await demo.getByText(first.what).click();
      await expect(demo.locator(".points:visible")).toHaveCount(0);
    }
    expect((await demo.boundingBox())!.height).toBeCloseTo(size, 0);
    await next.click();
    await next.click();
    await expectStep(0);
  });
}

test("the way back stays whole while a slow phone is still on the way", async ({
  page,
}) => {
  await arriveAt(page, "/#ai-more");
  const demo = page.locator("conductor-demo");
  for (let i = 0; i < 5; i++) await demo.locator("[data-main]").click();
  await page.evaluate(() => {
    const next = window.requestAnimationFrame.bind(window);
    window.requestAnimationFrame = (step) =>
      window.setTimeout(() => next(step), 400);
    document.addEventListener("jump:end", () => {
      document.body.dataset.arrived = "";
    });
  });
  await demo.getByRole("link", { name: "the notes" }).click();
  await expect(page.locator("body")).toHaveAttribute("data-arrived", "", {
    timeout: 30_000,
  });
  await expect(
    page.getByRole("button", { name: "Back to John the AI dev" }),
  ).toBeVisible();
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

test.describe("the HOME wall on a phone", () => {
  for (const viewport of [
    { width: 390, height: 844 },
    { width: 844, height: 390 },
  ]) {
    test.describe(`${viewport.width} by ${viewport.height}`, () => {
      test.use({ viewport, isMobile: true, hasTouch: true });

      test("a letter opens in place, with the way out on screen", async ({
        page,
      }) => {
        await arriveAt(page, "/");
        await seeAll(page);
        const frame = page.locator("[data-frame]").first();
        await frame.evaluate((el) =>
          el.scrollIntoView({ block: "center", behavior: "instant" }),
        );
        const wall = page.locator("dialog[data-zoomed]");
        const before = await page.evaluate(() => window.scrollY);
        await expect(async () => {
          await frame.tap();
          await expect(wall).toBeVisible({ timeout: 500 });
        }).toPass();
        await page.waitForTimeout(1200);
        const now = await page.evaluate(() => ({
          y: window.scrollY,
          wide: document.documentElement.scrollWidth - window.innerWidth,
        }));
        // Held sideways, WebKit nudges the page about 12px as any dialog opens.
        expect(Math.abs(now.y - before)).toBeLessThanOrEqual(16);
        expect(now.wide).toBeLessThanOrEqual(0);
        await expect(wall.locator("[data-leave]")).toBeInViewport({ ratio: 1 });
      });
    });
  }
});

test("each frame on the wall has its value's name, on one line and inside its frame", async ({
  page,
}) => {
  const wall = page.locator("#principles");
  for (const [width, height] of [
    [320, 568],
    [390, 844],
    [820, 1180],
    [1440, 900],
  ]) {
    await page.setViewportSize({ width, height });
    await arriveAt(page, "/#principles");
    const door = (await wall.locator("[data-door]").boundingBox())!;
    for (const [i, { title }] of principles.entries()) {
      const frame = wall.locator("[data-frame]").nth(i);
      await expect(frame).toHaveAccessibleName(title);
      const word = frame.locator("[data-word]");
      await expect(word).toHaveText(title);
      await expect(word).toBeInViewport({ ratio: 1 });
      const size = await word.evaluate((el) =>
        parseFloat(getComputedStyle(el).fontSize),
      );
      expect(size, `${title} at ${width}`).toBeGreaterThanOrEqual(14);
      const box = (await word.boundingBox())!;
      expect(box.height, `${title} on one line`).toBeLessThan(size * 1.5);
      const paper = (await frame.boundingBox())!;
      expect(box.x, `${title} inside its frame`).toBeGreaterThan(paper.x + 5);
      expect(box.x + box.width).toBeLessThan(paper.x + paper.width - 5);
      expect(box.y + box.height).toBeLessThan(paper.y + paper.height - 3);
      expect(paper.x + paper.width).toBeLessThan(door.x - 8);
    }
  }
});

test("a name on the wall grows into its name up close, and back", async ({
  page,
}) => {
  const wall = page.locator("#principles");
  const dialog = wall.locator("dialog");
  const place = async (el: Locator) => {
    const { x, y, width, height } = (await el.boundingBox())!;
    return [x, y, width, height];
  };
  for (const [width, height] of [
    [390, 844],
    [1440, 900],
  ]) {
    await page.setViewportSize({ width, height });
    await arriveAt(page, "/#principles");
    for (const [i, { id, title }] of principles.entries()) {
      const frame = wall.locator("[data-frame]").nth(i);
      const small = frame.locator("[data-word]");
      const big = dialog.getByRole("heading", { name: title });
      // Playwright may scroll the page to make its click, so measure as it lands.
      await small.evaluate((el) => {
        const note = () => {
          const { x, y, width, height } = el.getBoundingClientRect();
          Object.assign(window, { from: [x, y, width, height] });
        };
        window.addEventListener("click", note, { capture: true, once: true });
      });
      // Hold the move at its first moment, however slow the machine.
      await page.evaluate(() => {
        const animate = Element.prototype.animate;
        const held: Animation[] = [];
        Object.assign(window, { held, animate });
        Element.prototype.animate = function (...args) {
          const animation = animate.apply(this, args);
          animation.pause();
          held.push(animation);
          return animation;
        };
      });
      await frame.click();
      await expect(wall).toHaveAttribute("data-moving", "");
      // One name is drawn, where the small one was.
      await expect(small).toBeHidden();
      const from = await page.evaluate(
        () => (window as unknown as { from: number[] }).from,
      );
      const start = await place(big);
      // The same middle and width. Linux rounds each letter to whole pixels, more so in
      // small text, so there the same width can be a little shorter or taller.
      const spot = ([x, y, w, h]: number[]) => [x + w / 2, y + h / 2, w];
      for (const [at, value] of spot(from).entries()) {
        expect(spot(start)[at], `${title} at ${width}`).toBeCloseTo(value, 0);
      }
      const taller = start[3] / from[3];
      expect(taller, `${title}'s height at ${width}`).toBeGreaterThan(0.85);
      expect(taller, `${title}'s height at ${width}`).toBeLessThan(1.15);
      await page.evaluate(() => {
        const { held, animate } = window as unknown as {
          held: Animation[];
          animate: typeof Element.prototype.animate;
        };
        Element.prototype.animate = animate;
        for (const animation of held) animation.play();
      });
      await expect(wall).not.toHaveAttribute("data-moving");
      await expect(page).toHaveURL(`/principles#${id}`);
      await expect(page).toHaveTitle(/^My principles/);
      await expect(big).toBeInViewport({ ratio: 1 });
      await expect(big).toBeFocused();

      await page.goBack();
      await expect(dialog).toBeHidden();
      await expect(wall).not.toHaveAttribute("data-moving");
      await expect(small).toBeVisible();
      await expect(frame).toBeFocused();
    }
  }
});

test("a laptop at 150% zoom shows the whole first screen", async ({ page }) => {
  await page.setViewportSize({ width: 960, height: 526 });
  for (const title of ["dev", "lead", "product"]) {
    await arriveAt(page, `/?t=${title}`);
    const first = page.locator("[data-first-screen]");
    await expect(first.locator("h1")).toBeInViewport({ ratio: 1 });
    await expect(
      first.getByText("Technical Lead, Greenlight Rent"),
    ).toBeInViewport({ ratio: 1 });
    await expect(first.locator("[data-live] .title")).toBeInViewport({
      ratio: 1,
    });
  }
});

test("say hi is in the page, and the footer comes after it", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.locator("main #hi")).toHaveCount(1);
  await expect(page.locator("footer #hi")).toHaveCount(0);
});

test("On call and Simplify it each take four presses", async ({ page }) => {
  await arriveAt(page, "/#model-on-call");
  const call = page.locator("on-call-model");
  for (const name of ["Check each one", "Run it in local", "Run in staging"])
    await call.getByRole("button", { name }).click();
  await call.getByRole("button", { name: "Resend in prod" }).click();
  await expect(call.locator("[data-say]")).toContainText(
    "Resent the 3 emails that still apply.",
  );

  await arriveAt(page, "/#design-more");
  const form = page.locator("simplify-demo");
  const go = form.locator("[data-go]");
  for (const name of [
    "Drop the repeats",
    "Fill it in for them",
    "Fix the date",
    "Add a card",
  ]) {
    await expect(go).toHaveAccessibleName(name);
    await go.click();
  }
  await expect(form.locator("[data-status]")).toContainText(
    "Enrolled in one step instead of five.",
  );
});

test("the repeats can still go one at a time", async ({ page }) => {
  await arriveAt(page, "/#design-more");
  const form = page.locator("simplify-demo");
  const go = form.locator("[data-go]");
  for (const left of [3, 2, 1]) {
    await form.locator("[data-repeat]:not([inert]) button").first().click();
    await expect(form.locator("[data-tally]")).toContainText(
      `${7 + left} questions`,
    );
  }
  await expect(go).toHaveAccessibleName("Drop the repeat");
});

test("a link above the real run opens what John turned down", async ({
  page,
}) => {
  // Wherever the link is on the screen.
  for (const block of ["start", "center", "end"] as const) {
    await arriveAt(page, "/#ai-more");
    const link = page.getByRole("link", { name: "three things I turned down" });
    await link.evaluate(
      (el, block) => el.scrollIntoView({ block, behavior: "instant" }),
      block,
    );
    await link.focus();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/#turned-down$/);
    await expect(page.locator("#turned-down")).toBeInViewport();
    // It's right below, so nothing offers the way back over the demo's button.
    await page.waitForTimeout(1000);
    await expect(page.locator("[data-way-back]")).toBeHidden();
  }
});

test("an address ending in something that isn't a place leaves the tabs working", async ({
  page,
}) => {
  const errors: Error[] = [];
  page.on("pageerror", (error) => errors.push(error));
  await page.goto("/#%");
  await page.locator("button[aria-controls='dev-more']").click();
  const tabs = page
    .getByRole("tablist", { name: "Under the hood" })
    .getByRole("tab");
  await tabs.nth(1).click();
  await expect(tabs.nth(1)).toHaveAttribute("aria-selected", "true");
  expect(errors).toEqual([]);
});

test("a quote opened from the keyboard keeps its button on a short screen", async ({
  page,
}) => {
  await page.setViewportSize({ width: 960, height: 600 });
  await page.goto("/");
  const button = page.locator("[data-quote] [data-open]").first();
  await button.evaluate((el) => el.scrollIntoView({ block: "end" }));
  await button.press("Enter");
  await expect(button).toHaveAttribute("aria-expanded", "true");
  await expect(button).toBeInViewport({ ratio: 1 });
});

test("the browser's Back returns to a link that opened something above it", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await arriveAt(page, "/#puzzle-more");
  const link = page.locator("#puzzle-more").getByRole("link", {
    name: "How I built it",
  });
  await link.scrollIntoViewIfNeeded();
  const top = () => link.evaluate((el) => el.getBoundingClientRect().top);
  for (let i = 0; i < 2; i++) {
    await page.waitForTimeout(700);
    const was = await top();
    await link.click();
    await expect(page.locator("#dev-more")).toBeVisible();
    await expect(link).not.toBeInViewport();
    await page.waitForTimeout(1200);
    await page.goBack();
    await page.waitForTimeout(500);
    expect(Math.abs((await top()) - was)).toBeLessThan(3);
  }

  // A scroll of your own after that is kept by the next Back and Forward.
  await page.evaluate(() =>
    window.scrollBy({ top: -500, behavior: "instant" }),
  );
  await page.waitForTimeout(300);
  const own = await top();
  await page.goForward();
  await page.waitForTimeout(500);
  await page.goBack();
  await page.waitForTimeout(500);
  expect(Math.abs((await top()) - own)).toBeLessThan(3);
});

for (const width of [1440, 390]) {
  test(`the speech bubbles pop in when you reach them, and when Now opens again, ${width} wide`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/");
    const talk = page.locator("#resume .talk:visible");
    const bubbles = talk.locator(".say");
    const expectAll = async (opacity: string) => {
      for (const bubble of await bubbles.all())
        await expect(bubble).toHaveCSS("opacity", opacity);
    };
    await expect(bubbles).toHaveCount(4);
    await expect(talk).toHaveAttribute("data-waiting");
    await expectAll("0");
    await talk.evaluate((el) => el.scrollIntoView({ block: "center" }));
    await expectAll("1");

    const jobs = page.locator("#resume li button");
    await jobs.first().click();
    await expectAll("0");
    await jobs.last().click();
    await expectAll("1");
  });
}

for (const width of [375, 393])
  test(`at ${width}px each small button shares a row with what it goes with`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/");
    const box = async (selector: string) => {
      const { x, y, width, height } = (await page
        .locator(selector)
        .boundingBox())!;
      return { left: x, right: x + width, middle: y + height / 2 };
    };
    const address = await box("#hi [data-email]");
    const copy = await box("#hi [data-copy-email]");
    expect(Math.abs(copy.middle - address.middle)).toBeLessThan(4);
    expect(copy.left).toBeGreaterThan(address.right);
    const github = await box("#hi a[href*='github.com']");
    const resume = await box("#hi a[href='/resume']");
    expect(Math.abs(resume.middle - github.middle)).toBeLessThan(4);
    expect(resume.left).toBeGreaterThan(github.right);
    const up = await box("footer a[href='#top']");
    const words = await box("footer p");
    expect(Math.abs(up.right - words.right)).toBeLessThan(2);
  });

for (const [width, height] of [
  [393, 852],
  [820, 1100],
  [1440, 900],
])
  test(`at ${width}px a card and its story stay one shape while it closes`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height });
    await arriveAt(page, "/#product");
    const gaps = await page.evaluate(async () => {
      const card = document.querySelector<HTMLElement>("#product")!;
      const story = document.querySelector<HTMLElement>("#product-more")!;
      const next = document.querySelector<HTMLElement>("#hi")!;
      card.querySelector("button")!.click();
      void story.offsetHeight;
      const moves = document
        .getAnimations()
        .filter(({ effect }) =>
          [card, story].includes(
            (effect as KeyframeEffect).target as HTMLElement,
          ),
        );
      moves.forEach((move) => move.pause());
      const at = (time: number) => {
        for (const move of moves)
          move.currentTime = Math.min(
            time,
            Number(move.effect!.getComputedTiming().endTime) - 0.01,
          );
        const end = card.getBoundingClientRect().bottom;
        const top = story.getBoundingClientRect().top;
        const strip = getComputedStyle(card, "::after");
        const reach =
          strip.content === "none"
            ? end
            : end -
              parseFloat(getComputedStyle(card).borderBottomLeftRadius) +
              parseFloat(strip.height);
        return top - reach;
      };
      const gaps = [50, 150, 300, 599].map(at);
      // What's below is already where it will be once the story is gone.
      const before = next.getBoundingClientRect().top + window.scrollY;
      moves.forEach((move) => move.finish());
      await new Promise((done) => setTimeout(done, 100));
      const after = next.getBoundingClientRect().top + window.scrollY;
      return { gaps, jump: Math.abs(after - before), moves: moves.length };
    });
    expect(gaps.moves).toBeGreaterThan(0);
    for (const gap of gaps.gaps) expect(gap).toBeLessThanOrEqual(0.5);
    expect(gaps.jump).toBeLessThan(2);
  });

test("a reload opens what you were reading again, at the same line", async ({
  page,
}) => {
  await arriveAt(page, "/");
  const fold = page.locator("#ai-more");
  await (await openerOf(fold)).click();
  await expect(fold).toBeVisible();
  await fold.evaluate((room) =>
    Promise.allSettled(room.getAnimations().map((move) => move.finished)),
  );
  await fold.evaluate((room) =>
    window.scrollTo({
      top: window.scrollY + room.getBoundingClientRect().top + 900,
      behavior: "instant",
    }),
  );
  const top = () => fold.evaluate((room) => room.getBoundingClientRect().top);
  const before = await top();
  await page.reload();
  await expect(fold).toBeVisible();
  await expect
    .poll(async () => Math.abs((await top()) - before))
    .toBeLessThan(2);
});

test("on a phone a pressed résumé row stays under the finger", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await arriveAt(page, "/#resume");
  const rows = page.locator("plan-lineup li button");
  // The open row is under the first one pressed, and above the second.
  for (const at of [2, 6]) {
    const row = rows.nth(at);
    await row.evaluate((button) => {
      const { top } = button.getBoundingClientRect();
      window.scrollBy({ top: top - 400, behavior: "instant" });
    });
    const before = (await row.boundingBox())!.y;
    await row.click();
    await expect(row).toHaveAttribute("aria-expanded", "true");
    expect(Math.abs((await row.boundingBox())!.y - before)).toBeLessThan(2);
    // One that is still opening pushes the rows under it down, before the next press.
    await rows.first().evaluate((button) =>
      Promise.allSettled(
        button
          .closest("ol")!
          .getAnimations({ subtree: true })
          .filter(
            (move) => move.effect?.getComputedTiming().endTime !== Infinity,
          )
          .map((move) => move.finished),
      ),
    );
  }
});

test("a link in a step that is hidden can't take focus", async ({ page }) => {
  await arriveAt(page, "/#ai-more");
  const demo = page.locator("conductor-demo");
  /* A part that says "visible" shows through a parent that is hidden. */
  const through = () =>
    demo.evaluate(
      (el) =>
        [...el.querySelectorAll("a, button, input")].filter(
          (part) =>
            getComputedStyle(part).visibility === "visible" &&
            getComputedStyle(part.closest("[data-step]") ?? el).visibility ===
              "hidden",
        ).length,
    );
  const steps = await demo.locator("[data-step]").count();
  for (let step = 1; step <= steps; step++) {
    await expect.poll(through, `step ${step}`).toBe(0);
    if (step < steps) await demo.locator("[data-main]").click();
  }
});
