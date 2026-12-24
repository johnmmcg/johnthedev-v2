/* Turns the list of quotes into one at a time. "quote:change" fires on document each
   time another quote comes up. */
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
    const quotes = [...this.querySelectorAll<HTMLElement>("[data-quote]")];
    const dots = [...this.querySelectorAll<HTMLElement>("[data-dot]")];
    const previous = find("previous");
    const next = find("next");
    const end = quotes.length - 1;

    const show = (to: number) => {
      if (to === this.#at || !quotes[to]) return;
      const way = to > this.#at ? 1 : -1;
      const [from, into] = [quotes[this.#at], quotes[to]];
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
      const where = `${to + 1} of ${quotes.length}`;
      previous.setAttribute("aria-disabled", String(to === 0));
      next.toggleAttribute("data-last", to === end);
      next.setAttribute(
        "aria-label",
        to === end ? "Back to the first quote" : "Next quote",
      );
      find("count").textContent = where;
      find("status").textContent = `Quote ${where}, ${into.dataset.quote}`;
      document.dispatchEvent(new Event("quote:change"));
    };
    const forward = () => show(this.#at === end ? 0 : this.#at + 1);
    const back = () => show(this.#at - 1);

    next.addEventListener("click", forward);
    previous.addEventListener("click", back);
    dots.forEach((dot, i) => dot.addEventListener("click", () => show(i)));
    this.addEventListener("keydown", (event) => {
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey)
        return;
      if (event.key === "ArrowRight") show(this.#at + 1);
      else if (event.key === "ArrowLeft") back();
      else return;
      event.preventDefault();
    });

    // A swipe, for fingers. Up and down still scrolls the page.
    let finger: { id: number; x: number; y: number; dx: number } | null = null;
    list.addEventListener("pointerdown", (event) => {
      if (event.pointerType === "mouse" || !event.isPrimary) return;
      const { pointerId: id, clientX: x, clientY: y } = event;
      finger = { id, x, y, dx: 0 };
    });
    list.addEventListener("pointermove", (event) => {
      if (event.pointerId !== finger?.id) return;
      const dx = event.clientX - finger.x;
      const sideways = Math.abs(dx) > Math.abs(event.clientY - finger.y);
      if (!finger.dx && (Math.abs(dx) <= 8 || !sideways)) return;
      finger.dx = dx;
      const quote = quotes[this.#at];
      quote.dataset.held = "";
      quote.style.setProperty("--drag", `${dx * 0.6}px`);
    });
    const letGo = (event: PointerEvent) => {
      if (event.pointerId !== finger?.id) return;
      const { dx } = finger;
      finger = null;
      const quote = quotes[this.#at];
      delete quote.dataset.held;
      if (event.type === "pointerup" && dx <= -SWIPE) forward();
      else if (event.type === "pointerup" && dx >= SWIPE) back();
      quote.style.removeProperty("--drag");
    };
    list.addEventListener("pointerup", letGo);
    list.addEventListener("pointercancel", letGo);
  }
}

customElements.define("quote-deck", QuoteDeck);

export {};
