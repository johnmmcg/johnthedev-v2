import { showLabel, Timers } from "../../../lib/demo";
import { reducedMotion } from "../../../lib/motion";

/* How long the last edit shows before the tick. */
const EDIT_MS = 650;

class FlowDemo extends HTMLElement {
  #rows = [...this.querySelectorAll<HTMLButtonElement>("[data-flow]")];
  #one = this.querySelector<HTMLElement>("[data-one]")!;
  #count = this.querySelector<HTMLElement>("[data-count]")!;
  #say = this.querySelector<HTMLElement>("[data-say]")!;
  #reset = this.querySelector<HTMLElement>("[data-reset]")!;
  #button = this.querySelector<HTMLElement>("[data-change]")!;
  #timers = new Timers();
  #start = this.#say.textContent!.trim();
  #labels = this.#rows.map((row) => row.ariaLabel);
  #changed = false;
  #flights = new Set<Animation>();

  connectedCallback() {
    for (const row of this.#rows) {
      row.addEventListener("click", () => this.#fold(row));
    }
    this.#button.addEventListener("click", () => this.#change());
    this.#reset.addEventListener("click", () => this.#startOver());
  }

  get #folded() {
    return this.#rows.filter((row) => "done" in row.dataset).length;
  }

  #paint(say: string) {
    const folded = this.#folded;
    this.#one.toggleAttribute("data-used", folded > 0);
    this.#count.textContent = folded ? `×${folded}` : "";
    this.#reset.ariaDisabled = String(!folded && !this.#changed);
    this.#say.textContent = say;
  }

  #fold(row: HTMLButtonElement) {
    if ("done" in row.dataset) return;
    this.#clearEdits();
    this.#fly(row);
    row.dataset.done = "";
    row.ariaDisabled = "true";
    row.ariaLabel = `${row.dataset.flow} uses the one flow`;

    const folded = this.#folded;
    this.#paint(
      folded < this.#rows.length
        ? "One folded in, and one to go."
        : `One flow for both. Now change the Rules step${this.#changed ? " again" : ""}.`,
    );
  }

  #change() {
    if (this.#button.ariaDisabled === "true") return;
    this.#clearEdits();
    this.#changed = true;
    const folded = this.#folded;
    const owners = this.#rows.filter((row) => !("done" in row.dataset));
    for (const owner of folded ? [...owners, this.#one] : owners) {
      owner.querySelector('[data-step="rules"]')!.toggleAttribute("data-edit");
    }
    const copies = owners.length + (folded ? 1 : 0);
    if (copies === 1) this.#timers.after(EDIT_MS, () => this.#finish());
    this.#paint(
      copies === 1
        ? "Just one edit."
        : `Rules live in ${copies} places, so one change takes ${copies} edits.${folded ? "" : " Tap a flow to fold it in."}`,
    );
  }

  /* One edit reached both flows, and there is nothing left to do. */
  #finish() {
    this.#clearEdits();
    this.#mark(true);
    this.#paint("Done! One edit, and both flows got it.");
  }

  #mark(done: boolean) {
    this.#one.toggleAttribute("data-done", done);
    this.#button.ariaDisabled = done ? "true" : null;
    showLabel(this.#button, done ? "done" : "change");
    for (const words of this.querySelectorAll("[data-folded]")) {
      words.textContent = done ? "got the new rules" : "uses the one flow";
    }
  }

  #startOver() {
    this.#timers.clear();
    this.#mark(false);
    this.#clearEdits();
    for (const flight of this.#flights) flight.cancel();
    this.#changed = false;
    this.#rows.forEach((row, i) => {
      delete row.dataset.done;
      row.ariaDisabled = null;
      row.ariaLabel = this.#labels[i];
    });
    // The button is about to hide, so the keyboard goes back to the first flow.
    this.#rows[0].focus({ preventScroll: true });
    this.#paint(this.#start);
  }

  #clearEdits() {
    for (const step of this.querySelectorAll("[data-edit]")) {
      step.removeAttribute("data-edit");
    }
  }

  /* A copy of each step travels to the same step in the one flow. The copies live in the
     demo, so they stay with it if the page scrolls under them. */
  #fly(row: HTMLElement) {
    if (reducedMotion()) return;
    const home = this.getBoundingClientRect();
    row.querySelectorAll<HTMLElement>("[data-step]").forEach((step, i) => {
      const from = step.getBoundingClientRect();
      const to = this.#one
        .querySelector(`[data-step="${step.dataset.step}"]`)!
        .getBoundingClientRect();
      const copy = step.cloneNode(true) as HTMLElement;
      delete copy.dataset.step;
      copy.dataset.flying = "";
      copy.ariaHidden = "true";
      copy.style.cssText = `left: ${from.left - home.left}px; top: ${from.top - home.top}px;
        width: ${from.width}px; height: ${from.height}px;
        --tone: ${getComputedStyle(row).getPropertyValue("--tone")}`;
      this.append(copy);

      const there = `translate(${to.left - from.left}px, ${to.top - from.top}px)`;
      const flight = copy.animate(
        [
          { transform: "none", opacity: 1 },
          { transform: there, opacity: 1, offset: 0.8 },
          { transform: there, opacity: 0 },
        ],
        {
          duration: 520,
          delay: i * 45,
          easing: "cubic-bezier(0.22, 1, 0.36, 1)",
          fill: "both",
        },
      );
      this.#flights.add(flight);
      flight.onfinish = flight.oncancel = () => {
        this.#flights.delete(flight);
        copy.remove();
      };
    });
  }
}

customElements.define("flow-demo", FlowDemo);
