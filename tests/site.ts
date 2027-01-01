import { existsSync, globSync, readFileSync } from "node:fs";
import AxeBuilder from "@axe-core/playwright";
import {
  expect,
  test as base,
  type Locator,
  type Page,
} from "@playwright/test";

export { expect } from "@playwright/test";

/* What the tests know about the site: the pages in dist/, and how to find a fold. */

const DIST = "dist";
if (!existsSync(`${DIST}/index.html`)) {
  throw new Error(
    "There is no built site in dist/. Run `bun run build` first.",
  );
}

/** Every page of the built site, so a new one is covered without a change here. An old
    address that only sends you on isn't a page. Neither are a share card's two: /share/
    is the dialog's markup and /the/ sends you on (share.spec.ts has both). */
export const pages = globSync("**/*.html", { cwd: DIST })
  .filter(
    (file) =>
      !/^(share|the)\//.test(file) &&
      !readFileSync(`${DIST}/${file}`, "utf8").includes('http-equiv="refresh"'),
  )
  .map((file) => `/${file.replace(/(^index)?\.html$/, "")}`)
  .sort();

/** The pages by the first part of their address: /unfurl, /unfurl/cold-start, and so on. */
export const groups = Map.groupBy(pages, (page) => `/${page.split("/")[1]}`);

/** The parts of the homepage that open in place. */
export const folds = (page: Page) => page.locator("main [role=region][id]");

/** The button that opens a fold. */
export const openerOf = async (fold: Locator) =>
  fold
    .page()
    .locator(`button[aria-controls="${await fold.getAttribute("id")}"]`);

/** Goes to an address on a fresh load. A new hash alone wouldn't load the page again. */
export async function arriveAt(page: Page, address: string) {
  await page.goto("about:blank");
  await page.goto(address);
}

/** Scrolls to the end and back, so everything that waits to be seen has loaded. */
export async function seeAll(page: Page) {
  await page.evaluate(async () => {
    const frame = () => new Promise((done) => requestAnimationFrame(done));
    const step = window.innerHeight;
    for (let y = 0; y < document.documentElement.scrollHeight; y += step) {
      window.scrollTo({ top: y, behavior: "instant" });
      await frame();
      await frame();
    }
    window.scrollTo({ top: 0, behavior: "instant" });
    await frame();
  });
}

/** What axe finds wrong on the page, or in one part of it. */
export async function audit(page: Page, name: string, part?: string) {
  const axe = new AxeBuilder({ page });
  if (part) axe.include(part);
  const { violations } = await axe.analyze();
  const found = violations.flatMap(({ id, nodes }) =>
    nodes.map((node) => `${id} at ${node.target}: ${node.failureSummary}`),
  );
  expect.soft(found, name).toEqual([]);
}

/** Other sites (the Apple Music players) answer with an empty page, so their bad days
    aren't this site's. And it is silent: WebKit plays out loud even with no window, and
    the ducks squeak. */
export const test = base.extend({
  context: async ({ context }, use) => {
    await context.route(
      (url) => url.hostname !== "localhost",
      (route) => route.fulfill({ contentType: "text/html", body: "" }),
    );
    await context.addInitScript(() => {
      const { connect } = AudioNode.prototype;
      AudioNode.prototype.connect = function (this: AudioNode, to: never) {
        if (!((to as AudioNode) instanceof AudioDestinationNode))
          return connect.call(this, to);
        const mute = new GainNode(this.context, { gain: 0 });
        connect.call(mute, to);
        return connect.call(this, mute as never);
      } as typeof connect;
    });
    await use(context);
  },
});
