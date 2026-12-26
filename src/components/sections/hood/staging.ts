import type { TestArrival, TestStep } from "../../../data/hood";
import { reducedMotion } from "../../../lib/motion";
import { blocked, ready } from "./staging-words";

class StagingModel extends HTMLElement {
  #phone = this.querySelector<HTMLElement>("[data-phone]")!;
  #count = this.querySelector<HTMLElement>("[data-count]")!;
  #lock = this.querySelector<HTMLElement>("[data-lock]")!;
  #say = this.querySelector<HTMLElement>("[data-say]")!;
  #renters = 0;

  connectedCallback() {
    this.querySelector("[data-set-up]")!.addEventListener("click", () => {
      const step = this.#picked<TestStep>("step");
      this.#phone.dataset.at = step;
      this.#count.textContent = String(++this.#renters);
      this.#say.textContent = ready(this.#picked("arrives"), step);
    });
    this.querySelector("[data-prod]")!.addEventListener("click", () => {
      this.#say.textContent = blocked;
      this.#shake();
    });
  }

  #picked<T extends TestStep | TestArrival>(name: string) {
    return this.querySelector<HTMLInputElement>(
      `input[name="staging-${name}"]:checked`,
    )!.value as T;
  }

  #shake() {
    if (reducedMotion()) return;
    for (const running of this.#lock.getAnimations()) running.cancel();
    this.#lock.animate(
      { translate: ["0", "-4px", "3px", "-1.5px", "0"] },
      { duration: 420, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
    );
  }
}

customElements.define("staging-model", StagingModel);
