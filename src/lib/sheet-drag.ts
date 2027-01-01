/* On a phone, a sheet from the bottom can be dragged down to close it, the way unfurl's
   drawers can. It follows a finger that starts down from anywhere on it, and closes past a
   third of its height or on a quick flick. A sheet taller than the screen scrolls instead,
   and only its handle drags. */
import { reducedMotion } from "./motion";

const CLOSE_SHARE = 1 / 3;
/* In pixels a millisecond, over the last SPEED_MS. */
const FLICK_SPEED = 0.5;
const SPEED_MS = 100;
/* A finger that moves less than this is a press. */
const SLOP_PX = 8;
const SLIDE_MS = 240;
const FADE_MS = 180;

const phone = window.matchMedia("(max-width: 39.99rem)");

/** A scroll in the sheet is not a scroll of the page (jump.ts and settle.ts). */
export function keepScroll(sheet: HTMLDialogElement) {
  for (const type of [
    "wheel",
    "touchstart",
    "touchmove",
    "touchend",
    "touchcancel",
    "keydown",
  ]) {
    sheet.addEventListener(type, (event) => event.stopPropagation(), {
      passive: true,
    });
  }
}

/** Gives back `leave`, which closes the sheet: down off the screen on a phone, and with a
    fade anywhere else. */
export function startSheetDrag(sheet: HTMLDialogElement, panel: HTMLElement) {
  let down: PointerEvent | null = null;
  let dragging = false;
  let sliding = false;
  let low = 0;
  let samples: { y: number; t: number }[] = [];

  /** Puts the panel `y` down, with the page behind it lighter to match. */
  function place(y: number) {
    low = y;
    panel.style.translate = y ? `0 ${y}px` : "";
    sheet.style.setProperty("--veil", String(1 - y / panel.offsetHeight));
  }
  function move(ms: number, to: (part: number) => void) {
    const start = performance.now();
    sliding = true;
    return new Promise<void>((done) => {
      const step = (now: number) => {
        const part = reducedMotion()
          ? 1
          : Math.min(1, Math.max(0, (now - start) / ms));
        to(1 - (1 - part) ** 3);
        if (part < 1 && sheet.open) return requestAnimationFrame(step);
        sliding = false;
        done();
      };
      requestAnimationFrame(step);
    });
  }
  function slide(to: number) {
    const from = low;
    return move(SLIDE_MS, (part) => place(from + (to - from) * part));
  }
  const fade = () =>
    move(FADE_MS, (part) => {
      sheet.style.opacity = String(1 - part);
      sheet.style.setProperty("--veil", String(1 - part));
    });
  async function leave() {
    if (sliding) return;
    await (phone.matches ? slide(panel.offsetHeight) : fade());
    sheet.close();
  }
  // Escape leaves the same way. A second press closes it at once.
  sheet.addEventListener("cancel", (event) => {
    if (sliding || event.target !== sheet) return;
    event.preventDefault();
    void leave();
  });

  const measure = () =>
    sheet.toggleAttribute("data-tall", panel.offsetHeight > sheet.clientHeight);
  new ResizeObserver(() => {
    if (sheet.open && !low) measure();
  }).observe(panel);

  sheet.addEventListener("pointerdown", (event) => {
    if (!event.isPrimary || event.button !== 0 || sliding) return;
    if (!phone.matches || !panel.contains(event.target as Node)) return;
    down = event;
    samples = [{ y: event.clientY, t: event.timeStamp }];
  });
  sheet.addEventListener("pointermove", (event) => {
    if (event.pointerId !== down?.pointerId) return;
    const y = event.clientY - down.clientY;
    if (!dragging) {
      const x = Math.abs(event.clientX - down.clientX);
      if (Math.max(x, Math.abs(y)) < SLOP_PX) return;
      // Sideways leans the card, and up does nothing.
      if (y < x) {
        down = null;
        return;
      }
      dragging = true;
      sheet.setPointerCapture(event.pointerId);
    }
    samples.push({ y: event.clientY, t: event.timeStamp });
    samples = samples.filter(({ t }) => event.timeStamp - t < SPEED_MS);
    place(Math.max(0, y));
  });

  const end = (event: PointerEvent) => {
    if (event.pointerId !== down?.pointerId) return;
    down = null;
    if (!dragging) return;
    dragging = false;
    const [first] = samples;
    const took = event.timeStamp - first.t;
    const speed = took > 0 ? (event.clientY - first.y) / took : 0;
    const far = low > panel.offsetHeight * CLOSE_SHARE;
    if (event.type === "pointerup" && low > 0 && (far || speed > FLICK_SPEED))
      void leave();
    else void slide(0);
  };
  sheet.addEventListener("pointerup", end);
  sheet.addEventListener("pointercancel", end);
  sheet.addEventListener("close", () => {
    down = null;
    dragging = false;
    low = 0;
    panel.style.translate = "";
    sheet.style.opacity = "";
    sheet.style.removeProperty("--veil");
  });
  return leave;
}
