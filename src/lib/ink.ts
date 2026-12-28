/* A drawing that isn't here yet is a pencil sketch, and the ink goes over it when it lands.

   It only covers a wait of half a second or more. A drawing that is already here, comes
   sooner, or lands off screen, is just there. So is every drawing with reduced motion. A
   small one, or one with no sketch, fades in. ui/Drawing.astro has the styles.

   To see it on a fast connection, open the page with ?ink, or ?ink=slow for slow motion.
   Every drawing then waits a moment as you reach it. The live site has no such switch. */
import { reducedMotion } from "./motion";

const INK_MS = 1400;
const FADE_MS = 260;
/** Inking makes a drawing finish later than it could have, so only a real wait gets it.
    After a shorter one the drawing is just there. */
const WAIT_MS = 500;
/** Drawings going at once. Any more are just there. */
const MOST = 3;
/** Narrower than this, a pencil line is too thin to see. */
const SMALLEST = 200;

const review = import.meta.env.REVIEW
  ? new URLSearchParams(location.search).get("ink")
  : null;
const rate = review === "slow" ? 0.2 : 1;

/** When the page was first seen. */
const opened = () =>
  performance.getEntriesByName("first-contentful-paint")[0]?.startTime ??
  performance.now();

/** Drawings still on their way, and since when they have been waited for. */
const waiting = new Map<HTMLImageElement, number>();
let going = 0;

const showing = (image: HTMLImageElement) => {
  const { top, bottom, left, right } = image.getBoundingClientRect();
  return (
    bottom > 0 &&
    right > 0 &&
    top < window.innerHeight &&
    left < window.innerWidth &&
    image.checkVisibility({ visibilityProperty: true })
  );
};

function done(image: HTMLImageElement) {
  delete image.dataset.sketched;
  image.style.removeProperty("--sketch");
}

/** The sketch goes up, if there is one and it would show. */
function wait(image: HTMLImageElement) {
  if (waiting.has(image) || !image.checkVisibility()) return;
  image.onload = null;
  // The first drawing's sketch has been up since the page opened.
  const up = "sketched" in image.dataset;
  waiting.set(image, up ? opened() : performance.now());
  if (up) return;
  const { sketch } = image.dataset;
  if (!sketch || image.offsetWidth < SMALLEST) return;
  image.style.setProperty("--sketch", `url("${sketch}")`);
  image.dataset.sketched = "";
}

async function land(image: HTMLImageElement) {
  const since = waiting.get(image);
  waiting.delete(image);
  if (since === undefined) return done(image);
  await image.decode().catch(() => {});
  if (
    performance.now() - since < WAIT_MS ||
    going >= MOST ||
    reducedMotion() ||
    !showing(image)
  )
    return done(image);
  going++;
  const inked = "sketched" in image.dataset;
  // From here its pencil lines are the drawing's own, so nothing under them can show.
  if (inked) image.dataset.sketched = "inking";
  const move = inked
    ? image.animate(
        { maskPosition: ["0 0, 100% 100%", "0 0, 0 0"] },
        { duration: INK_MS, easing: "cubic-bezier(.35, .2, .5, .9)" },
      )
    : image.animate([{ opacity: 0 }, {}], {
        duration: FADE_MS,
        easing: "ease-out",
      });
  move.playbackRate = rate;
  await move.finished.catch(() => {});
  going--;
  done(image);
}

const near = new IntersectionObserver(
  (entries) => {
    for (const { target, isIntersecting } of entries) {
      const image = target as HTMLImageElement;
      if (!isIntersecting) continue;
      if (review !== null) {
        near.unobserve(image);
        wait(image);
        setTimeout(() => void land(image), 1000);
      } else if (image.complete) near.unobserve(image);
      else wait(image);
    }
  },
  { rootMargin: review === null ? "50%" : "-20%" },
);

/** Watches the drawings in `root`. */
export function startInk(root: ParentNode) {
  for (const image of root.querySelectorAll<HTMLImageElement>(
    "img[data-drawing]",
  )) {
    if (image.complete && review === null) done(image);
    else near.observe(image);
  }
}

export function startInkOnPage() {
  startInk(document);
  document.addEventListener(
    "load",
    ({ target }) => {
      if (review === null && target instanceof HTMLImageElement) {
        if ("drawing" in target.dataset) void land(target);
      }
    },
    true,
  );
  // A drawing on the first screen's next title was hidden until now.
  document.addEventListener("title:change", () =>
    requestAnimationFrame(() => {
      for (const image of document.querySelectorAll<HTMLImageElement>(
        "[data-scene] img[data-drawing]",
      )) {
        if (!image.complete) wait(image);
      }
    }),
  );
}
