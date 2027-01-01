/* Something that happens once, when you first scroll to it.

     arrive(el)                        `el` has data-waiting until some of it is on screen
     arrive(el, { watch, share })      until `share` of `watch` is on screen

   Style [data-waiting] as the start, and a transition away from it. Nothing waits without
   script, with reduced motion, or when it is on screen as the page opens. */
import { reducedMotion } from "./motion";

export function arrive(
  el: HTMLElement,
  { watch = el, share = 0.12 }: { watch?: Element; share?: number } = {},
) {
  if (reducedMotion()) return;
  if (el.getBoundingClientRect().top <= window.innerHeight * 0.9) return;
  el.dataset.waiting = "";
  const observer = new IntersectionObserver(
    (entries) => {
      if (!entries.at(-1)!.isIntersecting) return;
      delete el.dataset.waiting;
      observer.disconnect();
    },
    { threshold: share },
  );
  observer.observe(watch);
}
