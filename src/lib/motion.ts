export const motionQuery = window.matchMedia(
  "(prefers-reduced-motion: reduce)",
);

/** Read this at the moment something would move. The setting can change mid-visit. */
export const reducedMotion = () => motionQuery.matches;

const TAP_MS = 700;

/* A finger has no hover, so a tap plays the hover stroke once. Controls opt in with
   .brush or data-brush. A control with a <Node> also turns its arrow, one full turn. */
export function startBrush() {
  const taps = new WeakMap<Element, number>();

  const turn = (control: Element) =>
    control.querySelector("[data-node]")?.setAttribute("data-turning", "");

  document.addEventListener("pointerdown", (event) => {
    if (event.pointerType === "mouse") return;
    const control = (event.target as Element).closest(".brush, [data-brush]");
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
    const control = (event.target as Element).closest(".brush, [data-brush]");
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
