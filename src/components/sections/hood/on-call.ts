import { callSteps, type CallStep } from "../../../data/hood";
import { showLabel, Timers } from "../../../lib/demo";
import { reducedMotion } from "../../../lib/motion";

/* Where the step button leads. From staging on, only prod is left. */
const NEXT: Partial<Record<CallStep, CallStep>> = {
  alert: "checked",
  checked: "dry",
  dry: "local",
  local: "staging",
  resent: "alert",
  done: "alert",
};
const FOLLOW_UP = 1100;

class OnCallModel extends HTMLElement {
  #stages = [...this.querySelectorAll(".stages li")];
  #say = this.querySelector<HTMLElement>("[data-say]")!;
  #why = this.querySelector<HTMLElement>("[data-why]")!;
  #next = this.querySelector<HTMLElement>("[data-next]")!;
  #resend = this.querySelector<HTMLElement>("[data-resend]")!;
  #timers = new Timers();
  #step: CallStep = "alert";

  connectedCallback() {
    this.#next.addEventListener("click", () => {
      const to = NEXT[this.#step];
      if (to) this.#go(to);
    });
    this.#resend.addEventListener("click", () => {
      if (this.#step !== "staging") return;
      this.#go("resent");
      this.#timers.after(reducedMotion() ? 0 : FOLLOW_UP, () =>
        this.#go("done"),
      );
    });
  }
  disconnectedCallback() {
    this.#timers.clear();
  }

  #go(step: CallStep) {
    this.#timers.clear();
    this.#step = step;
    this.dataset.step = step;
    const { stage, say, why } = callSteps[step];
    this.#stages.forEach((el, i) =>
      el.toggleAttribute("data-reached", i <= stage),
    );
    showLabel(this.#next, step);
    this.#next.ariaDisabled = String(!NEXT[step]);
    showLabel(this.#resend, stage === 4 ? "sent" : "ready");
    this.#resend.ariaDisabled = String(step !== "staging");
    // The last two steps say the same thing, and it is only announced once.
    if (this.#say.textContent !== say) this.#say.textContent = say;
    this.#why.textContent = why;
  }
}

customElements.define("on-call-model", OnCallModel);
