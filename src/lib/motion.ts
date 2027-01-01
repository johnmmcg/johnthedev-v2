/** The site's two curves, for script. The same as --ease and --ease-wipe in tokens.css. */
export const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
export const EASE_WIPE = "cubic-bezier(0.45, 0, 0.15, 1)";

export const motionQuery = window.matchMedia(
  "(prefers-reduced-motion: reduce)",
);

/** Read this at the moment something would move. The setting can change mid-visit. */
export const reducedMotion = () => motionQuery.matches;

const TAP_MS = 700;

/* A finger has no hover, so a tap plays the hover once. Controls opt in with
   .stamp or data-stamp. A control with a <Node> also turns its arrow, one full turn. */
export function startStamp() {
  const taps = new WeakMap<Element, number>();

  const turn = (control: Element) =>
    control.querySelector("[data-node]")?.setAttribute("data-turning", "");

  document.addEventListener("pointerdown", (event) => {
    if (event.pointerType === "mouse") return;
    const control = (event.target as Element).closest(".stamp, [data-stamp]");
    if (!control) return;
    window.clearTimeout(taps.get(control));
    control.setAttribute("data-tapped", "");
    turn(control);
    taps.set(
      control,
      window.setTimeout(() => control.removeAttribute("data-tapped"), TAP_MS),
    );
  });

  document.addEventListener("pointerover", (event) => {
    if (event.pointerType !== "mouse") return;
    const control = (event.target as Element).closest(".stamp, [data-stamp]");
    if (control && !control.contains(event.relatedTarget as Node | null)) {
      turn(control);
    }
  });

  document.addEventListener("animationend", (event) => {
    if (event.animationName !== "node-turn") return;
    (event.target as Element)
      .closest("[data-turning]")
      ?.removeAttribute("data-turning");
  });
}
