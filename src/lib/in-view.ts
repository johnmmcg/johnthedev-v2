/* Looping motion that stops off screen. Use this instead of your own IntersectionObserver.

     whileInView(el)                      for CSS loops
     whileInView(el, { start, stop })     for loops run by script

   While `el` is off screen it has data-paused, so CSS loops need one rule:
     :global([data-paused]) .steam { animation-play-state: paused }

   start() runs when `el` comes into view and stop() when it leaves, always in pairs.
   With reduced motion it counts as off screen, so start() never runs. */
import { motionQuery, reducedMotion } from "./motion";

export function whileInView(
  el: HTMLElement,
  { start, stop }: { start?: () => void; stop?: () => void } = {},
) {
  let seen = false;
  let running = false;
  const update = () => {
    const run = seen && !reducedMotion();
    el.toggleAttribute("data-paused", !run);
    if (run === running) return;
    running = run;
    if (run) start?.();
    else stop?.();
  };
  new IntersectionObserver((entries) => {
    seen = entries.at(-1)!.isIntersecting;
    update();
  }).observe(el);
  motionQuery.addEventListener("change", update);
}
