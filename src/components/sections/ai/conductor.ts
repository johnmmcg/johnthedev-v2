import { showLabel } from "../../../lib/demo";

/** One step at a time, forward and back. The words and pictures are all in the page. */
class ConductorDemo extends HTMLElement {
  #steps = [...this.querySelectorAll<HTMLElement>("[data-step]")];
  #marks = [...this.querySelectorAll<HTMLElement>("[data-mark]")];
  #main = this.querySelector<HTMLElement>("[data-main]")!;
  #back = this.querySelector<HTMLElement>("[data-back]")!;
  #status = this.querySelector<HTMLElement>("[data-status]")!;
  #at = 0;

  connectedCallback() {
    this.#main.addEventListener("click", () =>
      this.#go((this.#at + 1) % this.#steps.length),
    );
    this.#back.addEventListener("click", () => {
      if (this.#at > 0) this.#go(this.#at - 1);
    });
  }

  #go(to: number) {
    this.#at = to;
    this.#steps.forEach((step, i) =>
      step.toggleAttribute("data-now", i === to),
    );
    this.#marks.forEach((mark, i) =>
      mark.toggleAttribute("data-reached", i <= to),
    );
    this.#back.ariaDisabled = String(to === 0);
    const now = this.#steps[to];
    showLabel(this.#main, now.dataset.step!);
    // The button keeps the focus, so a screen reader hears the step from here.
    this.#status.textContent = [...now.querySelectorAll("[data-say]")]
      .map((el) => el.textContent!.replace(/\s+/g, " ").trim())
      .join(". ");
  }
}

customElements.define("conductor-demo", ConductorDemo);
