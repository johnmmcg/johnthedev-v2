/* What the two demos in this section share. */

/** Timers that can all be stopped at once, so a demo can be reset at any point. */
export class Timers {
  #ids = new Set<number>();

  after(ms: number, run: () => void) {
    const id = window.setTimeout(() => {
      this.#ids.delete(id);
      run();
    }, ms);
    this.#ids.add(id);
  }

  clear() {
    this.#ids.forEach((id) => window.clearTimeout(id));
    this.#ids.clear();
  }
}

/** Show one of a button's labels. See Swap.astro. */
export function showLabel(button: HTMLElement, name: string) {
  for (const label of button.querySelectorAll<HTMLElement>("[data-label]")) {
    label.toggleAttribute("data-shown", label.dataset.label === name);
  }
}
