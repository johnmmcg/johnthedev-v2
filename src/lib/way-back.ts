/* After a link in the middle of the page jumps somewhere else on it, a button at the foot of
   the window takes you back to that link (components/shell/WayBack.astro). It goes away by
   itself, but not while it is pointed at or has the keyboard. The browser's own Back works
   too. */
const STAYS_MS = 10_000;

let timer = 0;
let back: (() => void) | undefined;
const button = () => document.querySelector<HTMLElement>("[data-way-back]");

const wait = () => {
  clearTimeout(timer);
  timer = window.setTimeout(hideWayBack, STAYS_MS);
};

export function hideWayBack() {
  clearTimeout(timer);
  back = undefined;
  button()?.removeAttribute("data-shown");
}

/** `up` is whether the link is further up the page. */
export function offerWayBack(go: () => void, up: boolean) {
  const el = button();
  if (!el) return;
  back = go;
  el.toggleAttribute("data-down", !up);
  el.setAttribute("data-shown", "");
  wait();
}

export function startWayBack() {
  const el = button()!;
  el.addEventListener("click", () => {
    const go = back;
    hideWayBack();
    go?.();
  });
  for (const type of ["pointerenter", "focusin"])
    el.addEventListener(type, () => clearTimeout(timer));
  for (const type of ["pointerleave", "focusout"])
    el.addEventListener(type, () => {
      if (back) wait();
    });
  document.addEventListener("keydown", ({ key }) => {
    if (key === "Escape") hideWayBack();
  });
  window.addEventListener("popstate", hideWayBack);
}
