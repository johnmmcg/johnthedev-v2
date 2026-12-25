import { showOne } from "../../../lib/one-of";

class RealProblem extends HTMLElement {
  connectedCallback() {
    const find = (name: string) =>
      this.querySelector<HTMLElement>(`[data-${name}]`)!;
    const rows = [...this.querySelectorAll<HTMLElement>("[data-row]")];
    const reasons = [...this.querySelectorAll<HTMLElement>("[data-reason]")];
    const [go, build, reset] = [find("go"), find("build"), find("reset")];
    const last = rows.length - 1;
    let at = 0;
    let built = false;

    const show = () => {
      const found = at === last;
      rows.forEach((row, i) => {
        row.toggleAttribute("data-in", i <= at);
        row.toggleAttribute("data-now", i === at);
        if (i <= at) row.removeAttribute("aria-hidden");
        else row.setAttribute("aria-hidden", "true");
      });
      const plan = showOne(find("builds"), at);
      const prompt = found ? "found" : at === 0 ? "start" : "closer";
      const say = showOne(find("say"), built ? `end-${at}` : prompt);

      find("label").textContent = found
        ? built
          ? "Try it again"
          : "Build the fix"
        : built
          ? "Go back and ask why"
          : "Ask why";
      build.setAttribute("aria-disabled", String(built || found));
      const nothingToTakeBack = found ? built : at === 0 && !built;
      reset.setAttribute("aria-disabled", String(nothingToTakeBack));

      // The list and the plan change without a word, so say them here too.
      const reason = reasons[at].textContent!.trim();
      find("status").textContent = built
        ? say
        : `${reason} If it gets built now: ${plan} ${say}`;
    };

    const startOver = () => {
      at = 0;
      built = false;
      show();
    };

    go.addEventListener("click", () => {
      if (at === last && built) return startOver();
      if (at === last) built = true;
      else {
        built = false;
        at++;
      }
      show();
    });
    // Both of these switch themselves off, so the keyboard moves on to the main button.
    build.addEventListener("click", () => {
      if (build.ariaDisabled === "true") return;
      built = true;
      go.focus({ preventScroll: true });
      show();
    });
    reset.addEventListener("click", () => {
      if (reset.ariaDisabled === "true") return;
      go.focus({ preventScroll: true });
      startOver();
    });
    if (this.dataset.rest) {
      at = Number(this.dataset.rest);
      show();
      // Nobody asked yet, so there is nothing to announce.
      find("status").textContent = "";
    }
  }
}

customElements.define("real-problem", RealProblem);
