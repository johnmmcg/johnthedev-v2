import {
  faster,
  fixes,
  timeline,
  type Fix,
  type Load,
} from "../../../data/hood";

const NONE = { dedupe: false, defer: false, lazy: false, cache: false };
const ALL = { dedupe: true, defer: true, lazy: true, cache: true };
const SLOWEST = timeline(NONE).ready;
const FASTEST = timeline(ALL).ready;

class CheckoutModel extends HTMLElement {
  #switches = [...this.querySelectorAll<HTMLElement>("[data-fix]")];
  #chart = this.querySelector<HTMLElement>(".chart")!;
  #share = this.querySelector<HTMLElement>(".share")!;
  #completion = this.querySelector<HTMLElement>("[data-completion]")!;
  #say = this.querySelector<HTMLElement>("[data-say]")!;
  #reset = this.querySelector<HTMLElement>("[data-reset]")!;
  #start = this.#say.textContent!.trim();
  #on: Record<Fix, boolean> = { ...NONE };

  connectedCallback() {
    for (const button of this.#switches) {
      const fix = button.dataset.fix as Fix;
      button.addEventListener("click", () => {
        this.#on[fix] = !this.#on[fix];
        this.#paint();
      });
    }
    this.#reset.addEventListener("click", () => {
      if (this.#reset.ariaDisabled === "true") return;
      this.#on = { ...NONE };
      this.#paint();
    });
  }

  #paint() {
    const on = this.#on;
    const { ready, bars } = timeline(on);
    const chosen = (Object.keys(fixes) as Fix[]).filter((fix) => on[fix]);
    const all = chosen.length === this.#switches.length;

    for (const button of this.#switches) {
      button.ariaChecked = String(on[button.dataset.fix as Fix]);
    }
    const is: Partial<Record<Load, string | false>> = {
      aAgain: on.dedupe && "cut",
      bAgain: on.dedupe && "cut",
      library: on.defer && "later",
      below: on.lazy && "later",
    };
    for (const row of this.querySelectorAll<HTMLElement>("[data-load]")) {
      const load = row.dataset.load as Load;
      const bar = row.querySelector<HTMLElement>(".bar")!;
      bar.style.setProperty("--from", String(bars[load].from));
      bar.style.setProperty("--takes", String(bars[load].takes));
      row.dataset.is = is[load] || "";
    }
    this.#chart.style.setProperty("--ready", String(ready));

    // 7.5 points is the real figure. The steps on the way there are made up, so they get no
    // number.
    const gain = (SLOWEST - ready) / (SLOWEST - FASTEST);
    this.#share.style.setProperty("--gain", String(gain));
    this.#completion.textContent = all
      ? "Up 7.5 points"
      : gain > 0
        ? "Going up"
        : "Where it started";

    this.toggleAttribute("data-moved", chosen.length > 0);
    this.#reset.ariaDisabled = String(!chosen.length);
    this.#say.textContent = all
      ? "People get their pages faster. Checkout completion rose 7.5 points."
      : chosen.length
        ? faster(chosen)
        : this.#start;
  }
}

customElements.define("checkout-model", CheckoutModel);
