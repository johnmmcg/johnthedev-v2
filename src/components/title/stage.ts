/* Shows the scene for the current title.

   A new scene is cut by a circle that grows from the title you picked. Going back to a
   scene that is still underneath pulls the circles above it back in, so changing your
   mind midway never jumps.

   The first scene's pictures load first. The rest follow one scene at a time once the page
   is done, or sooner on a sign that one is wanted: a pointer, a finger or the keyboard
   reaching a title, or a swipe starting. If a picture is slow or fails, the wipe goes
   ahead after a short wait. */
import { titleIds, type TitleId } from "../../data/site";
import { whileInView } from "../../lib/in-view";
import { reducedMotion } from "../../lib/motion";
import { enterScene, leaveScene } from "../../lib/scenes";
import { currentTitle, selectTitle } from "../../lib/title";

const WIPE_MS = 600;
const PICTURE_WAIT_MS = 400;
const FIRST_ENTER_MS = 1150;
const ENTER_MS = 670;
const SWIPE_PX = 48;

export function startStage(stage: HTMLElement) {
  const scenes = new Map<TitleId, HTMLElement>(
    titleIds.map((title) => [
      title,
      stage.querySelector<HTMLElement>(`[data-scene="${title}"]`)!,
    ]),
  );
  const picker = document.querySelector<HTMLElement>("[data-title-picker]")!;
  const live = document.querySelector<HTMLElement>("[data-title-live]")!;

  /** Titles on screen, bottom to top. More than one only during a wipe. */
  let stack: TitleId[] = [];
  /** Scenes on their way out, back into their circle. */
  const closing = new Set<TitleId>();
  const settleTimers = new Map<TitleId, number>();
  let enterTimer = 0;
  let request = 0;

  // ---------- pictures ----------
  const loads = new Map<TitleId, Promise<unknown>>();
  function load(title: TitleId) {
    let ready = loads.get(title);
    if (!ready) {
      const images = [...scenes.get(title)!.querySelectorAll("img")];
      ready = Promise.allSettled(
        images.map((image) => {
          image.loading = "eager";
          return image.decode();
        }),
      );
      loads.set(title, ready);
    }
    return ready;
  }

  // ---------- the wipe ----------
  function aim(title: TitleId) {
    const scene = scenes.get(title)!;
    const from = picker
      .querySelector(`[data-title="${title}"]`)!
      .getBoundingClientRect();
    const box = stage.getBoundingClientRect();
    const x = from.left + from.width / 2 - box.left;
    const y = from.top + from.height / 2 - box.top;
    const reach = Math.hypot(
      Math.max(x, box.width - x),
      Math.max(y, box.height - y),
    );
    scene.style.setProperty("--wipe-x", `${x}px`);
    scene.style.setProperty("--wipe-y", `${y}px`);
    scene.style.setProperty("--wipe-r", `${Math.ceil(reach) + 8}px`);
  }

  function remove(title: TitleId) {
    const scene = scenes.get(title)!;
    window.clearTimeout(settleTimers.get(title));
    closing.delete(title);
    stack = stack.filter((other) => other !== title);
    for (const name of ["data-live", "data-wiping", "data-covered", "style"]) {
      scene.removeAttribute(name);
    }
    leaveScene(title);
  }

  function settle(title: TitleId) {
    window.clearTimeout(settleTimers.get(title));
    if (!stack.includes(title)) return;
    if (closing.has(title)) {
      remove(title);
      return;
    }
    const scene = scenes.get(title)!;
    if (!scene.hasAttribute("data-wiping")) return;
    scene.removeAttribute("data-wiping");
    scene.style.removeProperty("--wipe");
    for (const under of stack.slice(0, stack.indexOf(title))) remove(under);
    scene.style.removeProperty("z-index");
  }

  function run(title: TitleId, to: 0 | 1) {
    const scene = scenes.get(title)!;
    if (to === 0) {
      closing.add(title);
      // It may have finished opening already, and then needs its circle back.
      if (!scene.hasAttribute("data-wiping")) {
        aim(title);
        scene.style.setProperty("--wipe", "1");
        scene.setAttribute("data-wiping", "");
        getComputedStyle(scene).getPropertyValue("--wipe");
      }
    } else closing.delete(title);
    scene.style.setProperty("--wipe", String(to));
    // In case no transition runs, or it is cut short.
    window.clearTimeout(settleTimers.get(title));
    settleTimers.set(
      title,
      window.setTimeout(() => settle(title), WIPE_MS + 120),
    );
  }
  stage.addEventListener("transitionend", (event) => {
    const { scene } = (event.target as HTMLElement).dataset;
    if (event.propertyName === "--wipe" && scene) settle(scene as TitleId);
  });

  function open(title: TitleId, previous: TitleId) {
    const scene = scenes.get(title)!;
    const top = scenes.get(stack.at(-1)!)!;
    const forward = titleIds.indexOf(title) >= titleIds.indexOf(previous);
    aim(title);
    scene.style.zIndex = String((Number(top.style.zIndex) || 0) + 1);
    scene.style.setProperty("--wipe-from", forward ? "1" : "-1");
    // Start closed before the transition exists, or it would run from open to closed.
    scene.style.setProperty("--wipe", "0");
    scene.setAttribute("data-live", "");
    getComputedStyle(scene).getPropertyValue("--wipe");
    scene.setAttribute("data-wiping", "");
    getComputedStyle(scene).getPropertyValue("--wipe");
    stack.push(title);
    run(title, 1);
  }

  // ---------- which scene is live ----------
  function arrive(title: TitleId, wait: number, instant: boolean) {
    window.clearTimeout(enterTimer);
    enterTimer = window.setTimeout(
      () => enterScene(title, { instant, reduced: reducedMotion() }),
      reducedMotion() ? 0 : wait,
    );
  }

  function makeReachable(title: TitleId) {
    for (const [other, scene] of scenes) scene.inert = other !== title;
  }

  function cut(title: TitleId) {
    for (const other of [...stack]) if (other !== title) remove(other);
    const scene = scenes.get(title)!;
    scene.removeAttribute("data-wiping");
    scene.removeAttribute("style");
    scene.setAttribute("data-live", "");
    closing.delete(title);
    stack = [title];
  }

  async function change(title: TitleId, previous: TitleId) {
    const mine = ++request;
    window.clearTimeout(enterTimer);
    makeReachable(title);
    const scene = scenes.get(title)!;
    const text = (selector: string) =>
      scene.querySelector(selector)?.textContent?.replace(/\s+/g, " ").trim();
    live.textContent = `${text(".title")}. ${text(".line")}`;

    await Promise.race([
      load(title),
      new Promise((done) => window.setTimeout(done, PICTURE_WAIT_MS)),
    ]);
    if (mine !== request) return;

    if (reducedMotion()) {
      cut(title);
    } else if (stack.includes(title)) {
      for (const above of stack.slice(stack.indexOf(title) + 1)) run(above, 0);
      if (closing.has(title)) run(title, 1);
    } else {
      open(title, previous);
    }
    for (const other of stack) {
      scenes.get(other)!.toggleAttribute("data-covered", other !== title);
    }
    arrive(title, ENTER_MS, false);
  }

  document.addEventListener("title:change", ({ detail }) => {
    void change(detail.title, detail.previous);
  });
  window.addEventListener("resize", () => {
    for (const title of stack) {
      if (scenes.get(title)!.hasAttribute("data-wiping")) aim(title);
    }
  });

  // ---------- signs that another title is wanted ----------
  for (const type of ["pointerover", "touchstart", "focusin"] as const) {
    picker.addEventListener(
      type,
      (event) => {
        const option = (event.target as Element).closest<HTMLElement>(
          "[data-title]",
        );
        if (option) void load(option.dataset.title as TitleId);
      },
      { passive: true },
    );
  }

  const neighbor = (step: 1 | -1): TitleId | undefined =>
    titleIds[titleIds.indexOf(currentTitle()) + step];

  let swipe: { x: number; y: number } | null = null;
  stage.addEventListener("pointerdown", (event) => {
    const own = (event.target as Element).closest("[data-no-swipe]");
    swipe =
      event.pointerType === "touch" && !own
        ? { x: event.clientX, y: event.clientY }
        : null;
  });
  stage.addEventListener("pointermove", (event) => {
    if (!swipe) return;
    const dx = event.clientX - swipe.x;
    if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(event.clientY - swipe.y))
      return;
    const next = neighbor(dx < 0 ? 1 : -1);
    if (next) void load(next);
  });
  stage.addEventListener("pointerup", (event) => {
    if (!swipe) return;
    const dx = event.clientX - swipe.x;
    const dy = event.clientY - swipe.y;
    swipe = null;
    if (Math.abs(dx) < SWIPE_PX || Math.abs(dx) < Math.abs(dy) * 1.5) return;
    const next = neighbor(dx < 0 ? 1 : -1);
    if (next) selectTitle(next);
  });
  stage.addEventListener("pointercancel", () => (swipe = null));

  // ---------- start ----------
  whileInView(stage);

  const first = currentTitle();
  cut(first);
  makeReachable(first);
  const ready = load(first);
  arrive(first, FIRST_ENTER_MS, true);
  stage.setAttribute("data-ready", "");

  // The other scenes, once nothing else is waiting. Not for someone saving data.
  const { connection } = navigator as Navigator & {
    connection?: { saveData?: boolean };
  };
  async function loadRest() {
    await ready;
    for (const title of titleIds) await load(title);
  }
  if (!connection?.saveData) {
    if (document.readyState === "complete") void loadRest();
    else window.addEventListener("load", () => void loadRest(), { once: true });
  }
}
