import { reducedMotion } from "../../../lib/motion";

/* The pour. Each one is its own layer that rises over the last, so a pour that is
   interrupted carries on under the next one and nothing jumps. A layer is removed once
   another covers it, or once it has drained. */
export function startCup(section: HTMLElement) {
  const find = <T extends Element = HTMLElement>(selector: string) =>
    section.querySelector<T>(selector)!;
  const cup = find("[data-cup]");
  const layers = find("[data-layers]");
  const layer = find<HTMLTemplateElement>("[data-layer]").content
    .firstElementChild as HTMLElement;
  const steam = find("[data-steam]");
  const reset = find<HTMLButtonElement>("[data-empty]");
  const status = find("[data-cup-status]");
  const cards = [
    ...section.querySelectorAll<HTMLButtonElement>("[data-coffee]"),
  ];

  const rest = (el: Element) =>
    Promise.allSettled(el.getAnimations().map((motion) => motion.finished));

  function show(card?: HTMLButtonElement) {
    for (const other of cards) {
      other.setAttribute("aria-pressed", String(other === card));
      other.toggleAttribute("data-done", other === card);
    }
    const pick = card?.dataset.coffee ?? "";
    cup.dataset.pick = pick;
    for (const notes of cup.querySelectorAll<HTMLElement>("[data-for]")) {
      notes.toggleAttribute("data-on", notes.dataset.for === pick);
    }
    reset.disabled = !card;
    status.textContent = card?.dataset.say ?? "";
    steam.removeAttribute("data-rise");
  }

  function pour(card: HTMLButtonElement) {
    const under = [...layers.children];
    const next = layer.cloneNode(true) as HTMLElement;
    next.style.cssText = card.style.cssText;
    layers.append(next);
    void next.offsetWidth;
    next.dataset.up = "";
    rest(next).then(() => {
      if ("up" in next.dataset) under.forEach((old) => old.remove());
    });

    show(card);
    if (reducedMotion()) return;
    void steam.getBoundingClientRect();
    steam.setAttribute("data-rise", "");
  }

  function empty() {
    for (const old of layers.children as HTMLCollectionOf<HTMLElement>) {
      delete old.dataset.up;
      rest(old).then(() => old.remove());
    }
    show();
  }

  for (const card of cards) {
    card.disabled = false;
    card.addEventListener("click", () =>
      card.ariaPressed === "true" ? empty() : pour(card),
    );
  }
  reset.addEventListener("click", () => {
    // The button is about to go, so the keyboard goes back to the coffee.
    cards.find((card) => card.ariaPressed === "true")?.focus();
    empty();
  });
}
