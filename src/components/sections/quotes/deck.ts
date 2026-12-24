/* Turns the quotes into pages, and opens one to its full length. "quote:change" fires on
   document each time a page turns or a quote opens. */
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
    const dots = [...this.querySelectorAll<HTMLElement>("[data-dot]")];
    const previous = find("previous");
    const next = find("next");
    const end = pages.length - 1;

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

      dots.forEach((dot, i) => {
        if (i === to) dot.setAttribute("aria-current", "true");
        else dot.removeAttribute("aria-current");
      });
      // A quote left open would leave its extra height behind on the next page.
      from
        .querySelectorAll<HTMLElement>("[data-full]")
        .forEach((quote) => setOpen(quote, false));
      const where = `${to + 1} of ${pages.length}`;
      previous.setAttribute("aria-disabled", String(to === 0));
      next.setAttribute("aria-disabled", String(to === end));
      find("count").textContent = where;
      find("status").textContent = `Page ${where}`;
      document.dispatchEvent(new Event("quote:change"));
    };
    const forward = () => show(this.#at + 1);
    const back = () => show(this.#at - 1);

    /** Closing long quotes shortens the page, so scroll by as much. The button that was
        pressed stays under the finger. */
    const inPlace = (button: HTMLElement, turn: () => void) => {
      button.addEventListener("click", () => {
        const { top } = button.getBoundingClientRect();
        turn();
        const moved = button.getBoundingClientRect().top - top;
        if (moved) window.scrollBy({ top: moved, behavior: "instant" });
      });
    };
    inPlace(next, forward);
    inPlace(previous, back);
    dots.forEach((dot, i) => inPlace(dot, () => show(i)));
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
      button.addEventListener("click", () => {
        if (swiped) return;
        const open = !quote.hasAttribute("data-full");
        const from = words.offsetHeight;
        setOpen(quote, open);
        if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
          words.animate(
            { height: [`${from}px`, `${words.offsetHeight}px`] },
            { duration: 340, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
          );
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
