/* Turns the quotes into pages, and opens one to its full length. "quote:change" fires on
   document each time a page turns or a quote opens. */
import { EASE } from "../../../lib/motion";
import { startPager } from "../../../lib/pager";

declare global {
  interface DocumentEventMap {
    "quote:change": Event;
  }
}

/** How far a finger has to travel to count as a swipe. */
const SWIPE = 44;

class QuoteDeck extends HTMLElement {
  #at = 0;

  connectedCallback() {
    const find = <T extends HTMLElement>(name: string) =>
      this.querySelector<T>(`[data-${name}]`)!;
    const list = find("list");
    const pages = [...this.querySelectorAll<HTMLElement>("[data-page]")];

    let swiped = false;

    const setOpen = (quote: HTMLElement, open: boolean) => {
      quote.toggleAttribute("data-full", open);
      quote
        .querySelector("[data-open]")!
        .setAttribute("aria-expanded", String(open));
    };

    const show = (to: number) => {
      if (to === this.#at || !pages[to]) return;
      const way = to > this.#at ? 1 : -1;
      const [from, into] = [pages[this.#at], pages[to]];
      this.#at = to;

      // The new one starts on the side it comes from, the old one leaves by the other.
      into.dataset.held = "";
      into.style.setProperty("--side-of", String(way));
      void into.offsetWidth;
      delete into.dataset.held;
      from.style.setProperty("--side-of", String(-way));
      delete from.dataset.current;
      into.dataset.current = "";

      pager.mark(to);
      // A quote left open would leave its extra height behind on the next page.
      from
        .querySelectorAll<HTMLElement>("[data-full]")
        .forEach((quote) => setOpen(quote, false));
      find("status").textContent = `Page ${to + 1} of ${pages.length}`;
      document.dispatchEvent(new Event("quote:change"));
    };
    const forward = () => show(this.#at + 1);
    const back = () => show(this.#at - 1);

    /** Closing long quotes shortens the page, so scroll by as much. The button that was
        pressed stays under the finger. */
    const pager = startPager(this, (to) => {
      const { bottom } = list.getBoundingClientRect();
      show(to);
      const moved = list.getBoundingClientRect().bottom - bottom;
      if (moved) window.scrollBy({ top: moved, behavior: "instant" });
    });
    this.addEventListener("keydown", (event) => {
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey)
        return;
      if (event.key === "ArrowRight") forward();
      else if (event.key === "ArrowLeft") back();
      else return;
      event.preventDefault();
    });

    this.querySelectorAll<HTMLElement>("[data-open]").forEach((button) => {
      const quote = button.closest<HTMLElement>("[data-quote]")!;
      const words = quote.querySelector<HTMLElement>("[data-words]")!;
      button.addEventListener("click", (event) => {
        if (swiped) return;
        const open = !quote.hasAttribute("data-full");
        const from = words.offsetHeight;
        setOpen(quote, open);
        if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
          words.animate(
            { height: [`${from}px`, `${words.offsetHeight}px`] },
            { duration: 340, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
          );
        // From the keyboard, the button has to stay where you can see it's in focus.
        if (!event.detail)
          Promise.allSettled(
            words.getAnimations().map((move) => move.finished),
          ).then(() => button.scrollIntoView({ block: "nearest" }));
        if (open) document.dispatchEvent(new Event("quote:change"));
      });
    });

    // A swipe, for fingers. Up and down still scrolls the page.
    // The press that ends a swipe doesn't open a quote.
    let finger: { id: number; x: number; y: number; dx: number } | null = null;
    list.addEventListener("pointerdown", (event) => {
      if (event.pointerType === "mouse" || !event.isPrimary) return;
      const { pointerId: id, clientX: x, clientY: y } = event;
      finger = { id, x, y, dx: 0 };
      swiped = false;
    });
    list.addEventListener("pointermove", (event) => {
      if (event.pointerId !== finger?.id) return;
      const dx = event.clientX - finger.x;
      const sideways = Math.abs(dx) > Math.abs(event.clientY - finger.y);
      if (!finger.dx && (Math.abs(dx) <= 8 || !sideways)) return;
      finger.dx = dx;
      swiped = true;
      const page = pages[this.#at];
      page.dataset.held = "";
      page.style.setProperty("--drag", `${dx * 0.6}px`);
    });
    const letGo = (event: PointerEvent) => {
      if (event.pointerId !== finger?.id) return;
      const { dx } = finger;
      finger = null;
      const page = pages[this.#at];
      delete page.dataset.held;
      if (event.type === "pointerup" && dx <= -SWIPE) forward();
      else if (event.type === "pointerup" && dx >= SWIPE) back();
      page.style.removeProperty("--drag");
    };
    list.addEventListener("pointerup", letGo);
    list.addEventListener("pointercancel", letGo);
  }
}

customElements.define("quote-deck", QuoteDeck);

export {};
