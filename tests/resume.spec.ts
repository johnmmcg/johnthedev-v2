import type { Page } from "@playwright/test";
import { arriveAt, expect, test } from "./site";

/** The address of each job, newest first. */
const jobsOf = (page: Page) =>
  page
    .locator("main [data-stop] header[id]")
    .evaluateAll((all) => all.map((job) => job.id));

/** The job is the one the page says it's on, and its dates and portrait can be seen, with
    nothing lying over the dates. */
async function expectJob(page: Page, id: string) {
  const stop = page.locator("[data-stop]", { has: page.locator(`#${id}`) });
  await expect(stop).toHaveAttribute("data-on");
  await expect(page.locator("[data-stop][data-on]")).toHaveCount(1);
  const dates = stop.locator("header .when");
  await expect(dates).toBeInViewport({ ratio: 1 });
  await expect
    .poll(() =>
      dates.evaluate((el) => {
        const { left, top, height } = el.getBoundingClientRect();
        return el.contains(
          document.elementFromPoint(left + 4, top + height / 2),
        );
      }),
    )
    .toBe(true);
  await expect(stop.locator("figure")).toBeInViewport();
}

test("the buttons step between jobs, and stop at the ends", async ({
  page,
}) => {
  await page.goto("/resume");
  const jobs = await jobsOf(page);
  const later = page.getByRole("button", { name: "Later" });
  const earlier = page.getByRole("button", { name: "Earlier" });
  await expect(later).toHaveAttribute("aria-disabled", "true");
  for (const id of jobs.slice(1)) {
    await earlier.click();
    await expect(page).toHaveURL(`/resume#${id}`);
    await expectJob(page, id);
  }
  await expect(earlier).toHaveAttribute("aria-disabled", "true");
  await later.click();
  await expectJob(page, jobs.at(-2)!);
});

test("the arrow keys step between jobs", async ({ page }) => {
  await page.goto("/resume");
  const [first, second, third] = await jobsOf(page);
  for (const [key, id] of [
    ["ArrowLeft", second],
    ["ArrowLeft", third],
    ["ArrowRight", second],
    ["ArrowRight", first],
  ]) {
    await page.keyboard.press(key);
    await expect(page).toHaveURL(`/resume#${id}`);
    await expectJob(page, id);
  }
});

for (const width of [1440, 390]) {
  test(`a link to one job lands on it at ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/resume");
    const jobs = await jobsOf(page);
    expect(jobs.length).toBeGreaterThan(1);
    for (const id of jobs) {
      await arriveAt(page, `/resume#${id}`);
      await expectJob(page, id);
    }
  });
}

test("the résumé's PDF opens in a new tab", async ({ page }) => {
  await page.goto("/resume");
  const link = page.getByRole("link", { name: "Download PDF" });
  await expect(link).toHaveAttribute("target", "_blank");
  await expect(link).not.toHaveAttribute("download");
  const file = await page.request.get((await link.getAttribute("href"))!);
  expect(file.ok()).toBe(true);
  expect((await file.body()).subarray(0, 5).toString()).toBe("%PDF-");
});

test("it prints on exactly two pages", async ({
  page,
  browserName,
}, testInfo) => {
  test.skip(browserName !== "chromium", "only Chromium can make a PDF");
  await page.goto("/resume");
  await page.evaluate(() => document.fonts.ready);
  const pdf = await page.pdf({ preferCSSPageSize: true });
  await testInfo.attach("resume.pdf", {
    body: pdf,
    contentType: "application/pdf",
  });
  const sheets = pdf.toString("latin1").match(/\/Type\s*\/Page\b/g);
  expect(sheets).toHaveLength(2);
});

test("printed from dark mode, it is still dark ink on white", async ({
  page,
}) => {
  await page.addInitScript(() => localStorage.setItem("theme", "dark"));
  await page.goto("/resume");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.emulateMedia({ media: "print" });
  const ink = await page
    .locator(".timeline")
    .evaluate((el) => getComputedStyle(el).color);
  const paper = await page.evaluate(
    () => getComputedStyle(document.body).backgroundColor,
  );
  expect(ink).toBe("rgb(0, 0, 0)");
  expect(paper).toBe("rgb(255, 255, 255)");
});

test("on a phone on its side every job shows all of its skills", async ({
  page,
}) => {
  await page.setViewportSize({ width: 844, height: 390 });
  await page.goto("/resume");
  for (const skills of await page.locator("[data-stop] .skills").all()) {
    await skills.evaluate((box) => box.scrollIntoView({ block: "end" }));
    await expect(skills).toBeVisible();
    const { y, height } = (await skills.boundingBox())!;
    expect(y + height).toBeLessThanOrEqual(391);
  }
});

test("the rest of a long list opens and closes under its own words", async ({
  page,
}) => {
  await page.goto("/resume");
  const more = page.locator("more-duties").first();
  await expect(more.locator("li").first()).toBeHidden();
  await more.getByRole("button", { name: /^Show \w+ more$/ }).click();
  await expect(more.locator("li").last()).toBeVisible();
  await more.getByRole("button", { name: "Show fewer" }).click();
  await expect(more.locator("li").first()).toBeHidden();
});
