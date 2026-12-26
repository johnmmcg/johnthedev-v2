/* Opening something in place: a button, and the room under it that grows. Used by the
   bands (Fold.astro) and by the four cards (Also.astro). A closed room is display: none,
   so its pictures load only when it opens. */
import { reducedMotion } from "../../lib/motion";

export class Fold {
  #button: HTMLElement;
  #room: HTMLElement;

  constructor(button: HTMLElement, room: HTMLElement) {
    this.#button = button;
    this.#room = room;
  }

  get isOpen() {
    return this.#button.ariaExpanded === "true";
  }

  set(open: boolean, atOnce = false) {
    if (open === this.isOpen) return;
    const room = this.#room;
    this.#button.ariaExpanded = String(open);
    room.toggleAttribute("data-at-once", atOnce);
    if (open) {
      room.dataset.on = "";
      void room.offsetHeight;
      room.dataset.open = "";
      return;
    }
    delete room.dataset.open;
    const over = room.getAnimations().map((move) => move.finished);
    void Promise.allSettled(over).then(() => {
      if (!this.isOpen) delete room.dataset.on;
    });
  }

  /** Brings the button up the screen, if what opens under it would start too low. */
  show(at = 0.3) {
    const { top } = this.#button.getBoundingClientRect();
    const goal = window.innerHeight * at;
    if (top <= goal) return;
    window.scrollBy({
      top: top - goal,
      behavior: reducedMotion() ? "instant" : "smooth",
    });
  }

  /** Closes from the far end, and puts you back at the button instead of further down. */
  leave() {
    const close = () => {
      this.set(false, true);
      const { top } = this.#button.getBoundingClientRect();
      window.scrollBy({
        top: top - window.innerHeight * 0.4,
        behavior: "instant",
      });
    };
    if (reducedMotion() || !document.startViewTransition) close();
    else document.startViewTransition(close).ready.catch(() => {});
    this.#button.focus({ preventScroll: true });
  }
}

/** Opens for a link to something inside it, on this page or in the address. */
export function openFor(root: HTMLElement, open: (target: Element) => void) {
  root.addEventListener("reveal", (event) => open(event.target as Element));
  // Or for one to the section it is the rest of: always from outside the page, and on it
  // when the link promises more than the section's own name (data-opens).
  const section = root.closest("section")!;
  section.addEventListener("reveal", (event) => {
    if (event.target === section && (event as CustomEvent).detail.open)
      open(section);
  });
  const id = decodeURIComponent(location.hash.slice(1));
  const target = id && document.getElementById(id);
  if (!target || !(root.contains(target) || target === section)) return;
  open(target);
  const land = () => target.scrollIntoView({ behavior: "instant" });
  land();
  window.addEventListener("load", land, { once: true });
}
